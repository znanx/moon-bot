module.exports = {
   help: ['aidetect'],
   use: 'query',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, 'paste a text or an image URL')
         conn.sendReact(m.chat, '🕒', m.key)
         const isUrl = /^https?:\/\//.test(text.trim())
         const json = await Api.get('/ai/content/detector', {
            input: text.trim(),
            type: isUrl ? 'image' : 'text'
         })
         if (!json.status) throw Func.jsonFormat(json)
         let txt = ``
         txt += `◦  *Verdict* : ${json.data.verdict}\n`
         txt += `◦  *AI Probability* : ${json.data.ai_probability}%\n`
         txt += `◦  *Human Probability* : ${json.data.human_probability}%\n`
         txt += `◦  *Confidence* : ${json.data.confidence}\n`
         if (json.data.reasoning) txt += `${json.data.reasoning}`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
