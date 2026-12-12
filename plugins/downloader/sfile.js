module.exports = {
   help: ['sfile'],
   use: 'link',
   tags: 'downloader',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      args,
      Func
   }) => {
      try {
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://sfile.co/3eQ9Xy6QesH')
         if (!/https?:\/\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/sfile', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No download link found.')
         const ext = (d.url.match(/\.([a-z0-9]{1,5})(?:\?|$)/i) || [])[1] || 'bin'
         const teks = ``
         teks += `   ◦  *Title* : ${d.title || '-'}\n`
         teks += `   ◦  *Author* : ${d.author || '-'}\n`
         teks += `   ◦  *Size* : ${d.size || '-'}\n`
         conn.sendFile(m.chat, d.url, d.title ? `${d.title}.${ext}` : Func.filename(ext), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
