module.exports = {
   help: ['file'],
   use: 'link | reply media',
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
         if (!text && !m.quoted) throw Func.example(usedPrefix, command, 'https://archio.qzz.io/1769917225413-cutecat.jfif to png')
         const parsed = (text || '').trim().match(/^(?:to\s+)?([a-z0-9]{1,10})$/i)
         if (!parsed) throw Func.texted('bold', '🚩 Specify the output format, e.g. *to png* or *png*.')
         const outputFormat = parsed[1].toLowerCase()
         let fileUrl
         if (text && /^https?:\/\/\S+\s+(?:to\s+)?[a-z0-9]{1,10}$/i.test(text.trim())) {
            fileUrl = text.trim().split(/\s+/)[0]
         } else if (m.quoted) {
            const q = m.quoted
            const mime = (q.msg || q).mimetype || ''
            if (!mime && !q.download) throw Func.texted('bold', '🚩 Reply a file or media to convert.')
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            fileUrl = cdn.data.url
         } else {
            throw Func.texted('bold', '🚩 Send a file URL plus the output format, or reply a media with *to format*.')
         }
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.post('/converter/file', {
            file_url: fileUrl,
            output_format: outputFormat
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 Conversion failed.')
         const ext = (d.filename || '').match(/\.([a-z0-9]{1,5})$/i)
         const teks = ``
         teks += `   ◦  *Format* : ${outputFormat.toUpperCase()}\n`
         teks += `   ◦  *Size* : ${d.size ? Func.formatNumber(d.size) + ' bytes' : '-'}\n`
         conn.sendFile(m.chat, d.url, d.filename || Func.filename(ext ? ext[1] : outputFormat), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
