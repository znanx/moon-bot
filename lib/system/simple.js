const { Function: Func, Converter } = require('@spacemoonx/wabot')
const crypto = require('node:crypto')
const fs = require('node:fs')

module.exports = conn => {
   /**
    * import baileys v7
    */
   let baileysPromise
   const getBaileys = async () => {
      if (!baileysPromise) baileysPromise = import('@whiskeysockets/baileys')
      return baileysPromise
   }

   /**
    *
    * @param {*} jid
    * @param {*} text
    * @param {*} caption
    * @param {*} opts
    * @returns
    */
   conn.fakeStory = async (jid, text, caption, opts = {}) => {
      let location = {
         key: {
            fromMe: false,
            participant: `0@s.whatsapp.net`,
            ...(jid ? {
               remoteJid: 'status@broadcast'
            } : {})
         },
         message: {
            "imageMessage": {
               "mimetype": "image/jpeg",
               "caption": caption,
               "jpegThumbnail": fs.readFileSync(`./src/image/thumbnail.jpg`)
            }
         }
      }
      return await conn.sendMessage(jid, {
         text,
         mentions: Func.mention(text)
      }, {
         userJid: conn.user.jid,
         quoted: location,
      })
   }
   /**
    *
    * @param {*} jid
    * @param {*} text
    * @param {*} fakeJid
    * @param {*} fakeText
    * @param {*} fakeGroupJid
    * @param {*} options
    * @returns
    */
   conn.fakeReply = async (jid, text = '', fakeJid = conn.user.jid, fakeText = '', fakeGroupJid, options) => {
      const { areJidsSameUser } = await getBaileys()
      return conn.reply(jid, text, {
         key: {
            fromMe: areJidsSameUser(fakeJid, conn.user.id),
            participant: fakeJid,
            ...(fakeGroupJid ? {
               remoteJid: fakeGroupJid
            } : {})
         },
         message: {
            conversation: fakeText
         },
         ...options
      })
   }
   /**
    *
    * @param {*} status
    * @returns
    */
   conn.setBio = async (status) => {
      return await conn.query({
         tag: "iq",
         attrs: {
            to: "s.whatsapp.net",
            type: "set",
            xmlns: "status",
         },
         content: [{
            tag: "status",
            attrs: {},
            content: Buffer.from(status, "utf-8"),
         }]
      })
   }
   /**
    *
    * @param {*} jid
    * @param {*} text
    * @param {*} quoted
    * @param {*} opts
    * @returns
    */
   conn.sendFDoc = async (jid, text, quoted, opts = {}) => {
      await conn.sendPresenceUpdate('composing', jid)
      return conn.sendMessage(jid, {
         contextInfo: {
            mentionedJid: Func.mention(text),
            ...opts
         },
         document: {
            url: 'https://qu.ax/vowNG.jpg'
         },
         url: 'https://mmg.whatsapp.net/v/t62.7119-24/31158881_1025772512163769_7208897168054919032_n.enc?ccb=11-4&oh=01_AdSBWokZF7M6H3NCfmTx08kHU3Dqw8rhlYlgUfXP6sACIg&oe=64CC069E&mms3=true',
         mimetype: (opts && opts.mime) ? opts.mime : Func.random(['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/pdf', 'text/rtf']),
         fileSha256: 'dxsumNsT8faD6vN91lNkqSl60yZ5MBlH9L6mjD5iUkQ=',
         pageCount: (opts && opts.pages) ? Number(opts.pages) : 25,
         fileEncSha256: 'QGPsr3DQgnOdGpfcxDLFkzV2kXAaQmgTV8mYDzwrev4=',
         jpegThumbnail: (opts && opts.thumbnail) ? await Func.createThumb(opts.thumbnail) : '',
         fileName: (opts && opts.fname) ? opts.fname : global.header,
         fileLength: (opts && opts.fsize) ? Number(opts.fsize) : 1000000000000,
         caption: text,
         mediaKey: 'u4PCBMBCnVT0s1M8yl8/AZYmeK8oOBAh/fnnVPujcgw=',
      }, {
         quoted
      })
   }
   /**
    *
    * @param {*} jid
    * @param {*} medias
    * @param {*} options
    * @returns
    */
   conn.sendAlbumMessageV2 = async (jid, medias, options = {}) => {
      const { generateWAMessageFromContent, generateWAMessage, isJidNewsletter } = await getBaileys()
      const time = options.delay ?? 500
      delete options.delay
      const album = await generateWAMessageFromContent(jid, {
         albumMessage: {
            expectedImageCount: medias.filter(v => v.image || (v.video && v.motion)).length,
            expectedVideoCount: medias.filter(v => v.video && !v.motion).length,
            ...options
         }
      }, { userJid: conn.user.jid, ...options })
      await conn.relayMessage(jid, album.message, { messageId: album.key.id })
      const send = content => generateWAMessage(jid, content, { userJid: conn.user.jid, upload: (stream, opts) => conn.waUploadToServer(stream, { ...opts, newsletter: isJidNewsletter(jid) }), ...options })
      for (const media of medias) {
         if (media.video && media.motion) {
            const video = Buffer.isBuffer(media.video) ? media.video : await Func.fetchBuffer(media.video.url || media.video)
            const image = await Converter.ffmpeg(video, ['-ss', '0', '-frames:v', '1', '-q:v', '2'], 'mp4', 'jpg')
            const img = await send({ image, caption: media.caption })
            img.message.imageMessage.contextInfo = {
               ...img.message.imageMessage.contextInfo,
               pairedMediaType: 5,
               statusSourceType: 0
            }
            img.message.messageContextInfo = {
               messageSecret: crypto.randomBytes(32),
               messageAssociation: {
                  associationType: 1,
                  parentMessageKey: album.key
               }
            }
            await conn.relayMessage(jid, img.message, { messageId: img.key.id })
            const vid = await send({ video: media.video })
            await conn.relayMessage(jid, {
               videoMessage: {
                  ...vid.message.videoMessage,
                  contextInfo: {
                     ...vid.message.videoMessage.contextInfo,
                     pairedMediaType: 6,
                     statusSourceType: 0
                  }
               },
               messageContextInfo: {
                  messageAssociation: {
                     associationType: 12,
                     parentMessageKey: img.key
                  }
               }
            }, {})
         } else {
            const msg = await send({ ...media, ...options })
            msg.message.messageContextInfo = {
               messageSecret: crypto.randomBytes(32),
               messageAssociation: {
                  associationType: 1,
                  parentMessageKey: album.key
               }
            }
            await conn.relayMessage(jid, msg.message, { messageId: msg.key.id })
         }
         await Func.delay(time)
      }
      return album
   }
   /**
    *
    * @param {string} jid
    * @param {string} title
    * @param {Array<{name: string, url?: string, image?: Buffer|string|object}>} images
    * @param {object} [quoted]
    * @returns {Promise<import('@whiskeysockets/baileys').WAMessage>}
    */
   conn.sendImgPoll = async (jid, title, images, quoted) => {
      const { prepareWAMessageMedia } = await getBaileys()
      const options = []
      for (const x of images) {
         const image = x.url ? { image: { url: x.url } } : { image: x.image }
         const media = await prepareWAMessageMedia(image, { upload: conn.waUploadToServer })
         options.push({
            ...x,
            hash: media.imageMessage.fileSha256
         })
      }
      const poll = await conn.sendMessage(jid, {
         poll: {
            name: title,
            values: options.map(x => x.name),
            selectableCount: 1,
            contentType: 'IMAGE',
            optionImageHashes: options.map(x => x.hash)
         }
      }, { quoted })
      for (const x of options) {
         await conn.sendMessage(jid, {
            image: x.url ? { url: x.url } : x.image,
            caption: x.name,
            association: {
               type: 'MEDIA_POLL',
               parent: poll.key
            }
         })
      }
      return poll
   }
}

Func.updateFile(require.resolve(__filename))
