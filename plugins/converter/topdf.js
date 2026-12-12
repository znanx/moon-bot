module.exports = {
   help: ['topdf'],
   use: 'reply photo',
   tags: 'converter',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         const urls = []
         if (text && /^https?:\/\/\S+(\s+https?:\/\/\S+)*$/.test(text.trim())) {
            urls.push(...text.trim().split(/\s+/))
         } else if (m.quoted) {
            const q = m.quoted
            const mime = (q.msg || q).mimetype || ''
            if (!mime || !/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', '🚩 Reply a photo.')
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            urls.push(cdn.data.url)
         } else {
            throw Func.example(usedPrefix, command, 'reply a photo, or send image URLs separated by spaces')
         }
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.post('/converter/topdf', {
            image: urls
         })
         if (!json.status) throw Func.jsonFormat(json)
         if (!json.data?.url) throw Func.texted('bold', '🚩 Failed to create the PDF.')
         const teks = ``
         teks += `   ◦  *Images* : ${urls.length}\n`
         teks += `   ◦  *Size* : ${json.data.size || '-'}\n`
         conn.sendFile(m.chat, json.data.url, Func.filename('pdf'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
