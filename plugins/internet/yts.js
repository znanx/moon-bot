module.exports = {
   help: ['ytssearch'],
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
         if (!text) throw Func.example(usedPrefix, command, 'kamar film')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/yts', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let txt = ``
         json.data.slice(0, 10).map((v, i) => {
            txt += `*${i + 1}.* ${v.title}\n`
            txt += `∘  *Channel* : ${v.author?.name || '-'}\n`
            txt += `∘  *Duration* : ${v.timestamp || '-'} | *Views* : ${v.view || '-'}\n`
            txt += `∘  *Posted* : ${v.ago || '-'}\n`
            txt += `∘  *Link* : ${v.url}\n`
         })
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}