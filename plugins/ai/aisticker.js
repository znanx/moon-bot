module.exports = {
   help: ['aisticker'],
   use: 'reply photo + prompt',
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
         if (!text) throw Func.example(usedPrefix, command, 'a clever person')
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime) throw Func.texted('bold', `🚩 Reply photo.`)
         if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         const json = await Api.post('/ai/sticker', {
            image: cdn.data.url,
            prompt: text,
            negative_prompt: '(worst quality, low quality:1.4), blurry, watermark, text'
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('webp'), `◦  *Prompt* : ${text}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
