module.exports = {
   help: ['github'],
   aliases: ['gitclone'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://github.com/rifnd/moon-bot')
         if (!/https?:\/\/(www\.)?github\.com\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/github', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No download link found.')
         const teks = ``
         teks += `   ◦  *Filename* : ${d.filename || '-'}\n`
         teks += `   ◦  *Repository* : ${args[0].trim()}\n`
         const ext = (d.filename || '').match(/\.([a-z0-9]{1,5})$/i)
         conn.sendFile(m.chat, d.url, d.filename || Func.filename(ext ? ext[1] : 'zip'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
