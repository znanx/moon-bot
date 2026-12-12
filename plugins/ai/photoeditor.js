module.exports = {
   help: ['photoeditor'],
   use: 'photo',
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
         let [style] = text ? text.split` | ` : []
         if (text && /^https?:\/\//.test(text)) {
            conn.sendReact(m.chat, '🕒', m.key)
            var json = await Api.get('/ai/photoeditor', {
               image_url: text,
               style: style || 'Anime 2D'
            })
         } else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) throw Func.texted('bold', `🚩 Reply photo or give an image URL.`)
            if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            var json = await Api.get('/ai/photoeditor', {
               image_url: cdn.data.url,
               style: style || 'Anime 2D'
            })
         }
         if (!json.status) throw Func.jsonFormat(json)
         const out = Array.isArray(json.data) ? (json.data[0] || {}).url : (json.data || {}).url
         if (!out) throw Func.texted('bold', '🚩 Failed to process the image.')
         conn.sendFile(m.chat, out, Func.filename('jpg'), `◦  *Style* : ${style || 'Anime 2D'}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
