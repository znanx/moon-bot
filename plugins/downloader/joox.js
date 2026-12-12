module.exports = {
   help: ['joox'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://www.joox.com/id/single/m8CS+uOYHRM_ofAduqVxwg==')
         if (!/https?:\/\/(www\.)?joox\.com\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/joox', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No audio found.')
         const teks = ``
         teks += `   ◦  *Title* : ${d.title || '-'}\n`
         teks += `   ◦  *Artist* : ${d.artist || '-'}\n`
         teks += `   ◦  *Album* : ${d.album || '-'}\n`
         teks += `   ◦  *Duration* : ${d.duration ? Func.toTime(d.duration * 1000) : '-'}\n`
         teks += `   ◦  *Release* : ${d.release || '-'}\n`
         conn.sendFile(m.chat, d.url, Func.filename('mp3'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
