module.exports = {
   help: ['wallpaperhd'],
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
         if (!text) throw Func.example(usedPrefix, command, 'sea')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/wallpaperhd', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let list = Array.isArray(json.data) ? json.data : [json.data]
         if (!list.length) throw Func.texted('bold', '🚩 No results found.')
         let pick = list[Math.floor(Math.random() * list.length)]
         let url = pick.urls?.full || pick.urls?.raw || pick.urls?.regular || pick.url
         if (!url) throw Func.texted('bold', '🚩 No wallpaper URL found.')
         let caption = ``
         caption += `◦  *Description* : ${pick.description || pick.alt_description || '-'}\n`
         caption += `◦  *Resolution* : ${pick.width || '-'} × ${pick.height || '-'}\n`
         caption += `◦  *Likes* : ${pick.likes || '-'}\n`
         conn.sendFile(m.chat, url, Func.filename('jpg'), caption, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}