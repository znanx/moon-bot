module.exports = {
   help: ['ytcomment'],
   use: 'reply photo + username | comment',
   tags: 'canvas',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         let [username, comment] = (text || '').split('|').map(v => v && v.trim())
         if (!username || !comment) throw Func.example(usedPrefix, command, 'alyachan | Lorem ipsum dolor sit amet')
         if (m.quoted ? m.quoted.message : m.msg.viewOnce) {
            let type = m.quoted ? Object.keys(m.quoted.message)[0] : m.mtype
            let q = m.quoted ? m.quoted.message[type] : m.msg
            if (/image/.test(type)) {
               conn.sendReact(m.chat, '🕒', m.key)
               const cdn = await Scraper.uploader(await conn.downloadMediaMessage(q))
               if (!cdn.status) throw Func.jsonFormat(cdn)
               const json = await Api.get('/canvas/ytcomment', {
                  avatar_url: cdn.data.url,
                  username,
                  comment
               })
               if (!json.status) throw Func.jsonFormat(json)
               conn.sendFile(m.chat, json.data.url, Func.filename('png'), global.footer, m)
            } else throw Func.texted('bold', `🚩 Only for photo.`)
         } else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) throw Func.texted('bold', `🚩 Reply photo with caption ${usedPrefix + command} username | comment`)
            if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            const json = await Api.get('/canvas/ytcomment', {
               avatar_url: cdn.data.url,
               username,
               comment
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.sendFile(m.chat, json.data.url, Func.filename('png'), global.footer, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
