module.exports = {
   help: ['verb'],
   use: 'text',
   tags: 'game',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/game/verb')
         if (!json.status) throw Func.jsonFormat(json)
         if (!json.data || typeof json.data != 'string') throw Func.texted('bold', '🚩 Failed to fetch a verb.')
         const teks = ``
         teks += `   ◦  *Verb* : ${json.data}\n`
         teks += `Make a sentence using this verb and reply to this message with your sentence!\n`
         conn.reply(m.chat, teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
