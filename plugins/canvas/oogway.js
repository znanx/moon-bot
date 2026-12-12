module.exports = {
   help: ['oogway', 'oogway2'],
   use: 'text',
   tags: 'canvas',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, 'The best way to predict the future is to create it')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/canvas/' + command, {
            text: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('png'), global.footer, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
