module.exports = {
   help: ['exifmedia'],
   aliases: ['mediaexif'],
   use: 'media',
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
         if (!mime || !/image|video|audio/.test(mime)) throw Func.texted('bold', `🚩 Reply a photo, video or audio.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         url = cdn.data.url
      }
      if (!url) throw Func.texted('bold', `🚩 Reply a photo, video or audio or send a link.`)
      conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/exif/media', {
            media_url: url
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data || {}
         let txt = ``
         for (const group of Object.keys(d)) {
            txt += `◦  *${group}*\n`
            if (typeof d[group] == 'object') {
               for (const [k, v] of Object.entries(d[group]).slice(0, 10)) txt += `     - ${k} : ${v}`
            } else txt += `     - ${d[group]}`
         }
         txt += `\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
