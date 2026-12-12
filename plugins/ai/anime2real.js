module.exports = {
   help: ['anime2real'],
   use: 'reply photo',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         if (text && /^https?:\/\//.test(text)) {
            conn.sendReact(m.chat, '🕒', m.key)
            var json = await Api.get('/ai/anime2real', {
               image_url: text
            })
         } else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) throw Func.texted('bold', `🚩 Reply photo or give an image URL.`)
            if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            var json = await Api.get('/ai/anime2real', {
               image_url: cdn.data.url
            })
         }
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), `◦  *Size* : ${json.data.size}\n◦  *Expires* : ${json.data.expires}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
