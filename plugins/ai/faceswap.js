module.exports = {
   help: ['faceswap'],
   use: 'photo + face url',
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
         if (!text || !/^https?:\/\//.test(text.trim())) throw Func.example(usedPrefix, command, 'https://example.com/face.jpg (while replying the base photo)')
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime) throw Func.texted('bold', `🚩 Reply the base photo first.`)
         if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         const json = await Api.get('/ai/face/swapper', {
            face_image_url: text.trim(),
            base_image_url: cdn.data.url
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), `◦  *Face* : ${text.trim()}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
