module.exports = {
   help: ['reverseimage'],
   aliases: ['rimage'],
   use: 'photo',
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
         if (!mime || !/image/.test(mime)) throw Func.texted('bold', `🚩 Reply a photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         url = cdn.data.url
      }
      if (!url) throw Func.texted('bold', `🚩 Reply a photo or send a link.`)
      conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/reverse', {
            image_url: url
         })
         if (!json.status) throw Func.jsonFormat(json)
         const engines = json.data?.engines || {}
         let txt = ``
         txt += `◦  *Matches* : ${json.data?.total ?? '-'}\n`
         for (const [k, v] of Object.entries(engines)) {
            txt += `◦  *${v.name || k}* : ${v.url}\n`
         }
         txt += `\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
