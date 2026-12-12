module.exports = {
   help: ['dropbox'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://www.dropbox.com/scl/fi/xxx/file.jpg?rlkey=xxx&dl=0')
         if (!/https?:\/\/(www\.)?dropbox\.com\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/dropbox', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No download link found.')
         const ext = d.file_type_extension || (d.url.match(/\.([a-z0-9]{1,5})(?:\?|$)/i) || [])[1] || 'bin'
         const teks = ``
         teks += `   ◦  *Type* : ${d['.tag'] || ext || '-'}\n`
         teks += d.image_width ? `   ◦  *Resolution* : ${d.image_width}x${d.image_height}` : ''
         teks += `\n`
         conn.sendFile(m.chat, d.url, Func.filename(ext), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
