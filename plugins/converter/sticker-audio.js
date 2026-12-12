const { randomBytes } = require('node:crypto')
const { promises: fsp } = require('node:fs')
const sharp = require('sharp')
const { Converter, Exif } = require('@spacemoonx/wabot')
const { proto, prepareWAMessageMedia } = require('@whiskeysockets/baileys')

const RAW = Symbol('rawFields')
if (!proto.Message.__rawPatched) {
   const originalEncode = proto.Message.encode
   proto.Message.encode = function (message, writer) {
      const w = originalEncode.call(this, message, writer)
      if (message?.[RAW]) for (const [f, body] of message[RAW]) w.uint32(f * 8 + 2).bytes(body)
      return w
   }
   proto.Message.__rawPatched = true
}

const varint = (n) => { const o = []; while (n > 127) { o.push((n % 128) | 128); n = Math.floor(n / 128) } o.push(n); return Buffer.from(o) }
const ld = (f, body) => Buffer.concat([varint(f * 8 + 2), varint(body.length), body])

const mediaDomainInfo = (key) => ld(74, Buffer.concat([Buffer.from([0x08, 0x01]), ld(2, Buffer.from(key))]))

const parseWebp = (b) => {
   if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') throw new Error('sticker must be WebP')
   const c = b.toString('ascii', 12, 16)
   if (c === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
   if (c === 'VP8L') return { width: 1 + (b[21] | ((b[22] & 0x3f) << 8)), height: 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)) }
   if (c === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }
   throw new Error('unsupported WebP chunk ' + c)
}

const toBuffer = async (input) => {
   if (Buffer.isBuffer(input)) return input
   if (typeof input === 'string') {
      const buf = await fsp.readFile(input)
      fsp.unlink(input).catch(() => { })
      return buf
   }
   throw new Error('empty or unresolvable media buffer')
}

const OPUS = ['-vn', '-c:a', 'libopus', '-b:a', '128k', '-ar', '48000']
const USAGE = (p, c) => `❌ Send a video with audio, or reply to an audio message while sending an image/video.\nOptions: *${p + c} --duration 15 --crop*`

module.exports = {
   help: ['stcaudio'],
   aliases: ['saudio', 'sa'],
   use: 'send video / reply audio + image | --duration <10-30> --crop',
   tags: 'converter',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      setting,
      Func
   }) => {
      try {
         const t = typeof text === 'string' ? text : ''
         const dur = Math.min(30, Math.max(10, Number(t.match(/--duration(?:\s|=)(\d+)/)?.[1]) || 10))
         const crop = /--crop\b/.test(t)

         const self = m.msg, rep = m.quoted
         const isMedia = (x) => x?.mimetype && (/^image\/(jpe?g|png)|^video\//.test(x.mimetype))
         const mediaMsg = isMedia(self) ? m : (isMedia(rep) ? rep : null)
         const audioMsg = rep?.mimetype?.startsWith?.('audio/') ? rep : null
         if (!mediaMsg) return conn.reply(m.chat, Func.texted('bold', USAGE(usedPrefix, command)), m)

         const mediaMime = (mediaMsg === m ? self : rep).mimetype
         const isVideo = /^video\//.test(mediaMime)
         const mediaBuf = await mediaMsg.download()
         if (!mediaBuf || !mediaBuf.length) return conn.reply(m.chat, global.status.wrong, m)
         await conn.sendReact(m.chat, '🕒', m.key).catch(() => { })

         // ── frame → webp 512×512 ───────────────────────────────────────────
         const exif = { packname: setting.sk_pack, author: setting.sk_author }
         let webp
         if (isVideo) {
            const vf = crop
               ? 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512,fps=15,setsar=1'
               : 'scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=0x00000000,setsar=1'
            webp = await Exif.writeExifWebp(
               await Converter.ffmpeg(mediaBuf, ['-t', String(dur), '-vf', vf, '-pix_fmt', 'yuva420p', '-an', '-vcodec', 'libwebp', '-quality', '50', '-loop', '0', '-vsync', '0'], '', 'webp'),
               exif
            )
         } else if (crop) {
            webp = await Exif.writeExifWebp(await sharp(mediaBuf).resize(512, 512, { fit: 'cover' }).webp().toBuffer(), exif)
         } else {
            webp = await toBuffer(await Exif.writeExifImg(mediaBuf, exif))
         }
         webp = await toBuffer(webp)

         // ── sumber audio → PTT opus ────────────────────────────────────────
         const fromAudioMsg = async () => {
            const raw = await audioMsg.download()
            if ((audioMsg.seconds || 0) > dur) return Converter.ffmpeg(raw, [...OPUS, '-t', String(dur)], 'ogg', 'opus')
            return Converter.toPTT(raw)
         }
         let ptt
         if (isVideo) {
            try {
               ptt = await Converter.ffmpeg(mediaBuf, [...OPUS, '-t', String(dur)], '', 'opus')
            } catch {
               if (audioMsg) ptt = await fromAudioMsg()
               else return conn.reply(m.chat, Func.texted('bold', USAGE(usedPrefix, command)), m)
            }
         } else {
            if (!audioMsg) return conn.reply(m.chat, Func.texted('bold', USAGE(usedPrefix, command)), m)
            ptt = await fromAudioMsg()
         }

         // ── embed PTT ke stiker (raw field 134) ────────────────────────────
         const { audioMessage } = await prepareWAMessageMedia(
            { audio: ptt, mimetype: 'audio/ogg; codecs=opus' },
            { upload: conn.waUploadToServer }
         )

         const audioBytes = Buffer.concat([
            Buffer.from(proto.Message.AudioMessage.encode(proto.Message.AudioMessage.create({
               ...audioMessage,
               mimetype: 'audio/ogg; codecs=opus',
               seconds: audioMessage.seconds ?? dur
            })).finish()),
            ld(17, mediaDomainInfo(audioMessage.mediaKey))
         ])

         const info = parseWebp(webp)
         const { stickerMessage } = await prepareWAMessageMedia(
            { sticker: webp },
            { upload: conn.waUploadToServer }
         )

         const contextInfo = Buffer.concat([
            Buffer.from(proto.ContextInfo.encode(proto.ContextInfo.create({
               stanzaId: m.key.id,
               participant: m.key.participant || m.sender,
               quotedMessage: m.message
            })).finish()),
            mediaDomainInfo(stickerMessage.mediaKey),
            ld(82, varint(13001))
         ])

         const stickerBase = Buffer.concat([
            Buffer.from(proto.Message.StickerMessage.encode(proto.Message.StickerMessage.create({
               ...stickerMessage,
               mimetype: 'image/webp',
               height: info.height,
               width: info.width,
               isAnimated: isVideo,
               stickerSentTs: Date.now()
            })).finish()),
            ld(17, contextInfo)
         ])

         const futureProofBody = ld(1, ld(26, Buffer.concat([stickerBase, ld(26, audioBytes)])))
         const payload = proto.Message.create({ messageContextInfo: { messageSecret: randomBytes(32) } })
         payload[RAW] = [[134, futureProofBody]]
         await conn.relayMessage(m.chat, payload, {})
         await conn.sendReact(m.chat, '✅', m.key).catch(() => { })
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, Func.jsonFormat(e), m)
      }
   },
   error: false,
   limit: true
}
