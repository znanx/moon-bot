module.exports = {
   help: ['img2img'],
   use: 'photo + prompt',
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
         if (!text) throw Func.example(usedPrefix, command, 'photo of a woman, photorealistic | lowres')
         let [prompt, negative_prompt] = text.split` | `
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime) throw Func.texted('bold', `🚩 Reply photo.`)
         if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         const json = await Api.post('/ai/img2img', {
            image_url: cdn.data.url,
            prompt,
            negative_prompt: negative_prompt || 'BadDream, cartoon, anime, blurry, low quality, deformed face, watermark, text',
            model: 'absolute_reality_1_8_1',
            sampler: 'euler',
            n: '1'
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.images[0].url, Func.filename('jpg'), `◦  *Prompt* : ${prompt}\n◦  *Model* : ${json.data.model}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
