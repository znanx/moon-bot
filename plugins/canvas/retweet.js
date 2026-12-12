module.exports = {
   help: ['retweet'],
   use: 'reply photo + comment | display_name | username',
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
         let [comment, displayName, username] = (text || '').split('|').map(v => v && v.trim())
         if (!comment) throw Func.example(usedPrefix, command, 'Lorem ipsum | Alya Chan | alyachan.api')
         if (m.quoted ? m.quoted.message : m.msg.viewOnce) {
            let type = m.quoted ? Object.keys(m.quoted.message)[0] : m.mtype
            let q = m.quoted ? m.quoted.message[type] : m.msg
            if (/image/.test(type)) {
               conn.sendReact(m.chat, '🕒', m.key)
               const cdn = await Scraper.uploader(await conn.downloadMediaMessage(q))
               if (!cdn.status) throw Func.jsonFormat(cdn)
               const json = await Api.get('/canvas/retweet', {
                  avatar_url: cdn.data.url,
                  comment,
                  display_name: displayName || 'Alya Chan',
                  username: username || 'alyachan.api',
                  theme: 'dark'
               })
               if (!json.status) throw Func.jsonFormat(json)
               conn.sendFile(m.chat, json.data.url, Func.filename('png'), global.footer, m)
            } else throw Func.texted('bold', `🚩 Only for photo.`)
         } else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) throw Func.texted('bold', `🚩 Reply photo with caption ${usedPrefix + command} comment | display_name | username`)
            if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            const json = await Api.get('/canvas/retweet', {
               avatar_url: cdn.data.url,
               comment,
               display_name: displayName || 'Alya Chan',
               username: username || 'alyachan.api',
               theme: 'dark'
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
