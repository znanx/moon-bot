module.exports = {
   help: ['bstation'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://www.bilibili.tv/en/video/4794614162264064')
         if (!/https?:\/\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/bstation', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const links = json.data.final_urls?.[0]?.links || []
         if (!links.length) throw Func.texted('bold', '🚩 No download link found.')
         const videos = links.filter(v => v.file_type == 'video' && v.link_url)
         videos.sort((a, b) => (parseInt(b.file_quality) || 0) - (parseInt(a.file_quality) || 0))
         const pick = videos[0] || links.find(v => v.link_url)
         if (!pick) throw Func.texted('bold', '🚩 No downloadable media found.')
         const teks = ``
         teks += `   ◦  *Title* : ${json.data.final_urls?.[0]?.title || json.data.title || '-'}\n`
         teks += `   ◦  *Quality* : ${pick.file_quality ? pick.file_quality + (pick.file_quality_units || '') : 'default'}\n`
         teks += `   ◦  *Type* : ${pick.file_type}\n`
         conn.sendFile(m.chat, pick.link_url, Func.filename(pick.file_ext || 'mp4'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
