module.exports = {
   help: ['tiktoksearch'],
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
         if (!text) throw Func.example(usedPrefix, command, 'google')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/tiktok', {
            q: text,
            type: 'item'
         })
         if (!json.status) throw Func.jsonFormat(json)
         let list = Array.isArray(json.data) ? json.data : [json.data]
         if (!list.length) throw Func.texted('bold', '🚩 No results found.')
         let txt = ``
         list.slice(0, 10).map((v, i) => {
            txt += `*${i + 1}.* ${v.userNickname || v.username || '-'}\n`
            txt += `∘  *Description* : ${(v.contentSummary || v.desc || '-').slice(0, 100)}\n`
            txt += `∘  *Likes* : ${v.diggCount || '-'} | *Comments* : ${v.commentCount || '-'}\n`
            txt += `∘  *Plays* : ${v.playCount || '-'} | *Duration* : ${v.durationInSeconds || '-'}s\n`
            if (v.url) txt += `∘  *Link* : ${v.url}`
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