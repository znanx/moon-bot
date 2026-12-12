module.exports = {
   help: ['pinterestvid'],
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
         if (!text) throw Func.example(usedPrefix, command, 'cat')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/pinterest/video', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let list = Array.isArray(json.data) ? json.data : [json.data]
         if (!list.length) throw Func.texted('bold', '🚩 No results found.')
         let txt = ``
         list.slice(0, 5).map((v, i) => {
            txt += `*${i + 1}.* ${v.title || v.description || '-'}\n`
            if (v.url) txt += `∘  *Link* : ${v.url}`
            if (v.video_url) txt += `∘  *Video* : ${v.video_url}`
            txt += `\n`
         })
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}