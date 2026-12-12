module.exports = {
   help: ['cat', 'dog', 'koala', 'racoon'],
   tags: 'random',
   run: async (m, {
      conn,
      command,
      Func
   }) => {
      try {
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/random/' + command)
         if (!json.status) throw Func.jsonFormat(json)
         const caption = `◦  *Type* : ${command}`
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), caption, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
