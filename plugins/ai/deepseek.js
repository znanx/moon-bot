module.exports = {
   help: ['deepseek'],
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
         if (!text) throw Func.example(usedPrefix, command, 'what is javascript')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.post('/ai/deepseek', {
            model: 'deepseek/deepseek-v4-flash',
            include_reasoning: false,
            messages: [{
               role: 'user',
               content: text
            }]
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
