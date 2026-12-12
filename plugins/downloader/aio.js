module.exports = {
   help: ['aio', 'aioaudio'],
   use: 'link',
   tags: 'downloader',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (!text || !/^https?:\/\//.test(text)) throw Func.example(usedPrefix, command, 'https://www.tiktok.com/@bocilllllllll/video/7478653068712643845')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/aio', { url: text })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         const caption = `◦  *Title* : ${d.title || '-'}\n◦  *Author* : ${d.author || '-'}\n◦  *Source* : ${d.platform || d.source || '-'}`
         if (command == 'aioaudio') {
            const audio = d.result.find(v => v.type == 'audio')
            if (!audio) throw Func.texted('bold', '🚩 No audio source found for this link.')
            return conn.sendFile(m.chat, audio.url, Func.filename(audio.extension || 'mp3'), caption, m)
         }
         const videos = d.result.filter(v => v.type == 'video')
         if (!videos.length) throw Func.texted('bold', '🚩 No downloadable media found for this link.')
         const best = videos.find(v => /hd/i.test(v.quality) && /no_watermark/i.test(v.quality)) || videos.find(v => /no_watermark/i.test(v.quality)) || videos[0]
         conn.sendFile(m.chat, best.url, Func.filename(best.extension || 'mp4'), caption, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
