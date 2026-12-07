const { exec } = require('child_process')
const { readFile, writeFile, unlink } = require('fs/promises')
const path = require('path')
const { promisify } = require('util')
const execAsync = promisify(exec)
module.exports = {
   help: ['hdvideo'],
   aliases: ['hdvid'],
   use: 'reply video',
   tags: 'tools',
   run: async (m, {
      conn,
      usedPrefix,
      Func
   }) => {
      try {
         if (m.quoted ? m.quoted.message : m.msg.viewOnce) {
            let type = m.quoted ? Object.keys(m.quoted.message)[0] : m.mtype
            let q = m.quoted ? m.quoted.message[type] : m.msg
            if (/video/.test(type)) {
               conn.sendReact(m.chat, '🕒', m.key)
               let old = new Date()
               let buffer = await q.download()
               if (!buffer) return conn.reply(m.chat, Func.texted('bold', '❌ Failed to download video.'), m)
               let input = path.join(path.resolve('./tmp'), `input-${Func.filename('mp4')}`)
               let output = path.join(path.resolve('./tmp'), `output-${Func.filename('mp4')}`)
               await writeFile(input, buffer)
               await execAsync(`ffmpeg -y -i "${input}" -c:v libx264 -preset medium -profile:v high -level 4.1 -tune film -x264-params "subme=9:psy=1:psy-rd=1.00,0.15:ref=4:bframes=3:b-pyramid=2:keyint=250:min-keyint=25:scenecut=40:rc-lookahead=60:qcomp=0.60:qpmax=69:qpstep=4:deblock=0,0" -maxrate 16500k -bufsize 14400k -c:a aac -b:a 128k -movflags +faststart "${output}"`)
               await conn.sendFile(m.chat, await readFile(output), Func.filename('mp4'), `🍟 *Process* : ${((new Date - old) * 1)} ms`, m)
            } return conn.reply(m.chat, Func.texted('bold', `❌ Only for video.`), m)
         } else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) return conn.reply(m.chat, Func.texted('bold', `❌ Reply video.`), m)
            if (!/video\/(mp4)/.test(mime)) return conn.reply(m.chat, Func.texted('bold', `❌ Only for video.`), m)
            conn.sendReact(m.chat, '🕒', m.key)
            let old = new Date()
            let buffer = await q.download()
            if (!buffer) return conn.reply(m.chat, Func.texted('bold', '❌ Failed to download video.'), m)
            let input = path.join(path.resolve('./tmp'), `input-${Func.filename('mp4')}`)
            let output = path.join(path.resolve('./tmp'), `output-${Func.filename('mp4')}`)
            await writeFile(input, buffer)
            await execAsync(`ffmpeg -y -i "${input}" -c:v libx264 -preset medium -profile:v high -level 4.1 -tune film -x264-params "subme=9:psy=1:psy-rd=1.00,0.15:ref=4:bframes=3:b-pyramid=2:keyint=250:min-keyint=25:scenecut=40:rc-lookahead=60:qcomp=0.60:qpmax=69:qpstep=4:deblock=0,0" -maxrate 16500k -bufsize 14400k -c:a aac -b:a 128k -movflags +faststart "${output}"`)
            await conn.sendFile(m.chat, await readFile(output), Func.filename('mp4'), `🍟 *Process* : ${((new Date - old) * 1)} ms`, m)
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   premium: true,
   error: false
}
