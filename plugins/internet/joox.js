module.exports = {
   help: ['jooxsearch'],
   use: 'query',
   tags: 'internet',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, 'whatever')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/joox', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let list = Array.isArray(json.data) ? json.data : [json.data]
         if (!list.length) throw Func.texted('bold', '🚩 No results found.')
         let txt = ``
         list.slice(0, 10).map((v, i) => {
            txt += `*${i + 1}.* ${v.title}\n`
            txt += `∘  *Artist* : ${v.artist || '-'}\n`
            txt += `∘  *Album* : ${v.album || '-'}\n`
            txt += `∘  *Duration* : ${v.duration || '-'}\n`
         })
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}