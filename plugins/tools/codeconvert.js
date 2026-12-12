module.exports = {
   help: ['codeconvert'],
   use: 'code',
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
         if (!text || !/>/.test(text)) throw Func.example(usedPrefix, command, 'JavaScript>Python | function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }')
         const split = text.indexOf('|')
         const meta = (split > -1 ? text.slice(0, split) : text).trim()
         const code = split > -1 ? text.slice(split + 1).trim() : ''
         const [from, to] = meta.split('>').map(v => v.trim())
         if (!from || !to || !code) throw Func.texted('bold', '🚩 Invalid format. Use: from>to | code')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.post('/tools/codeconvert', {
            code,
            from,
            to
         })
         if (!json.status) throw Func.jsonFormat(json)
         const data = json.data || {}
         const result = data.code || data.result || data.text || JSON.stringify(data)
         let txt = ``
         txt += `◦  *From* : ${from}\n`
         txt += `◦  *To* : ${to}\n`
         txt += '```' + `\n${result}` + '```' + ``
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
