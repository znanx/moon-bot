module.exports = {
   help: ['cocofun'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://coco.fun/share/post/A2KegsxMbh2CaeYwKGK8Kw==')
         if (!/https?:\/\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/cocofun', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No video found.')
         const teks = ``
         teks += `   ◦  *Title* : ${d.title || '-'}\n`
         teks += `   ◦  *Likes* : ${d.like != null ? Func.formatNumber(d.like) : '-'}\n`
         teks += `   ◦  *Views* : ${d.play_count != null ? Func.formatNumber(d.play_count) : '-'}\n`
         teks += `   ◦  *Duration* : ${d.duration ? d.duration + 's' : '-'}\n`
         conn.sendFile(m.chat, d.url, Func.filename('mp4'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
