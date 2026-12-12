module.exports = {
   help: ['pixiv'],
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
         if (!text) throw Func.example(usedPrefix, command, 'kiryu')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/pixiv', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let illusts = json.illusts || json.data?.illusts || []
         if (!illusts.length) throw Func.texted('bold', '🚩 No results found.')
         let txt = ``
         txt += `◦  *Query* : ${json.tag || text}\n`
         txt += `◦  *Total* : ${json.illustsTotal || illusts.length}\n`
         illusts.slice(0, 5).map((v, i) => {
            txt += `*${i + 1}.* ${v.title || '-'}\n`
            txt += `∘  *Type* : ${v.type || '-'}\n`
            txt += `∘  *Pages* : ${v.page_count || '-'}\n`
            txt += `∘  *URL* : ${v.url}\n`
         })
         let img = illusts.find(v => v.url_big || v.url_w || v.url)
         if (img) conn.sendFile(m.chat, img.url_big || img.url_w || img.url, Func.filename('jpg'), txt, m)
         else conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}