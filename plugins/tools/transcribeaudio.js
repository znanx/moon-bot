module.exports = {
   help: ['transcribeaudio'],
   aliases: ['sttaudio', 'totextaudio'],
   use: 'audio',
   tags: 'tools',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
      let url
      if (text && /^https?:\/\//.test(text.trim())) url = text.trim()
      else {
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime || !/audio/.test(mime)) throw Func.texted('bold', `🚩 Reply an audio.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         url = cdn.data.url
      }
      if (!url) throw Func.texted('bold', `🚩 Reply an audio or send a link.`)
      conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/transcribe/audio', {
            audio_url: url
         })
         if (!json.status) throw Func.jsonFormat(json)
         let txt = ``
         txt += `◦  *Text* : ${json.data.text}\n`
         if (json.data.raw && json.data.raw.language) txt += `◦  *Language* : ${json.data.raw.language}`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
