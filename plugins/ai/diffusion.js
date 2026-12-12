module.exports = {
   help: ['diffusion'],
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
         if (!text) throw Func.example(usedPrefix, command, 'girl anime')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/ai/diffusion', {
            prompt: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), `◦  *Prompt* : ${text}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
