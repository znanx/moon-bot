module.exports = {
   help: ['unshorten'],
   aliases: ['longurl', 'expandurl'],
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
         if (!text || !/^https?:\/\//.test(text.trim())) throw Func.example(usedPrefix, command, 'https://bit.ly/46KUqc7')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/unshorten', {
            url: text.trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const item = Array.isArray(json.data) ? json.data[0] : json.data
         let txt = ``
         txt += `◦  *Short* : ${item.url || text.trim()}\n`
         txt += `◦  *Long* : ${item.longUrl || item.resolved || item.expanded || (item.status === 410 ? 'Dead / expired link' : item.redirected || item.url || '-')}\n`
         if (item.title) txt += `◦  *Title* : ${item.title}`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
