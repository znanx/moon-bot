module.exports = {
   help: ['transcribeyoutube'],
   aliases: ['yttotext'],
   use: 'link',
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
         if (!text || !/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(text.trim())) throw Func.example(usedPrefix, command, 'https://youtube.com/shorts/rDt2ANW3le4')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/transcribe/youtube', {
            url: text.trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const data = json.data || {}
         const result = data.text || data.transcript || data.result || JSON.stringify(data)
         let txt = ``
         txt += `◦  *Text* : ${result}\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
