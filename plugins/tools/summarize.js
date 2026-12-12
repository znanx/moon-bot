module.exports = {
   help: ['summarize'],
   aliases: ['ringkas'],
   use: 'text',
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
         if (!text) throw Func.example(usedPrefix, command, 'en Love and peace are two sides of the same coin. When we choose to love, we choose to live in peace.')
         if (m.quoted && m.quoted.text && !text) text = m.quoted.text
         conn.sendReact(m.chat, '🕒', m.key)
         let language = 'en'
         let content = text
         if (/^[a-zA-Z]{2,3}\s/.test(text)) {
            language = text.split(/\s/)[0].toLowerCase()
            content = text.slice(text.split(/\s/)[0].length).trim()
         }
         if (!content) throw Func.texted('bold', '🚩 Provide the text to summarize.')
         const json = await Api.get('/tools/summarize', {
            text: content,
            language
         })
         if (!json.status) throw Func.jsonFormat(json)
         const data = json.data || {}
         const result = data.summary || data.result || data.text || (typeof data == 'string' ? data : JSON.stringify(data))
         let txt = ``
         txt += `◦  *Language* : ${language}\n`
         txt += `◦  *Result* : ${result}\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
