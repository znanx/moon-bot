module.exports = {
   help: ['rotate'],
   aliases: ['flipimage'],
   use: 'reply photo',
   tags: 'tools',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
      let url
      if (text && /^https?:\/\//.test(text.trim())) url = text.trim()
      else {
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime || !/image\/(jpe?g|png|webp)/.test(mime)) throw Func.texted('bold', `🚩 Reply a photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         url = cdn.data.url
      }
      if (!url) throw Func.texted('bold', `🚩 Reply a photo or send a link.`)
      conn.sendReact(m.chat, '🕒', m.key)
         const action = text && /flip|flop/i.test(text) ? text.match(/flip|flop/i)[0].toLowerCase() : 'flop'
         const json = await Api.get('/tools/rotate', {
            image_url: url,
            action
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, 'Rotate - ' + Func.randomString(10) + '.jpg', '', m, {
            document: true
         })
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
