module.exports = {
   help: ['bstationsearch'],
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
         if (!text) throw Func.example(usedPrefix, command, 'demon slayer')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/bstation', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let list = json.data?.result || json.data || []
         if (!list.length) throw Func.texted('bold', '🚩 No results found.')
         let txt = ``
         list.slice(0, 10).map((v, i) => {
            txt += `*${i + 1}.* ${v.title}\n`
            txt += `∘  *Author* : ${v.author?.nickname || '-'}\n`
            txt += `∘  *Views* : ${v.view || '-'} | *Duration* : ${v.duration || '-'}\n`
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