module.exports = {
   help: ['likee'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://l.likee.video/v/MmMNz4')
         if (!/https?:\/\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downlodaer/likee', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         const url = d.no_watermark || d.watermark
         if (!url) throw Func.texted('bold', '🚩 No video found.')
         const teks = ``
         teks += `   ◦  *Title* : ${d.title || '-'}\n`
         teks += `   ◦  *Author* : ${d.nick_name || d.user_name || '-'}\n`
         teks += `   ◦  *Likes* : ${d.like_count || '-'}\n`
         teks += `   ◦  *Comments* : ${d.comment_count || '-'}\n`
         teks += `   ◦  *Caption* : ${d.caption || '-'}\n`
         conn.sendFile(m.chat, url, Func.filename('mp4'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
