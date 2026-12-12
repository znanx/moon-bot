module.exports = {
   help: ['gpt4'],
   use: 'prompt',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, 'what is artificial intelligence')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/ai/gpt4', {
            prompt: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.reply(m.chat, json.data.content, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
