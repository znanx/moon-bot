module.exports = {
   help: ['cnn', 'cnnget'],
   use: 'query',
   tags: 'news',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (command == 'cnn') {
            const json = await Api.get('/news/cnn')
            if (!json.status) throw Func.jsonFormat(json)
            conn.cnn = conn.cnn ? conn.cnn : {}
            conn.cnn[m.chat] = json.data
            let txt = ``
            json.data.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}cnnget <number>* to read the full article.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.cnn?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached news list. Use *${usedPrefix}cnn* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/news/cnn/get', { url })
            if (!json.status) throw Func.jsonFormat(json)
            let txt = ``
            txt += `◦  *Title* : ${json.title}\n`
            txt += `◦  *Date* : ${json.date || '-'}\n`
            txt += `${json.description || ''}\n\n${json.content || ''}\n`
            conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
