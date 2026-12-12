module.exports = {
   help: ['mega'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://mega.nz/file/cNtwDSpI#KuhG03P1Qg5kLa69jZ7ohb3FF8G6ITNuMFsFyQVMudw')
         if (!/https?:\/\/(mega\.nz|mega\.co\.nz)\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/mega', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No download link found.')
         const ext = (d.filename || '').match(/\.([a-z0-9]{1,5})$/i)
         const teks = ``
         teks += `   ◦  *Filename* : ${d.filename || '-'}\n`
         teks += `   ◦  *Size* : ${d.size || '-'}\n`
         conn.sendFile(m.chat, d.url, d.filename || Func.filename(ext ? ext[1] : 'bin'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
