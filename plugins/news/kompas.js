module.exports = {
   help: ['kompas', 'kompasget'],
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
         if (command == 'kompas') {
            const json = await Api.get('/news/kompas')
            if (!json.status) throw Func.jsonFormat(json)
            conn.kompas = conn.kompas ? conn.kompas : {}
            conn.kompas[m.chat] = json.data.results
            let txt = ``
            json.data.results.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}kompasget <number>* to read the full article.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.kompas?.[m.chat]
            let guid = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached news list. Use *${usedPrefix}kompas* first.`)
               guid = list[parseInt(text.trim()) - 1]?.guid
               if (!guid) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/news/kompas/get', { guid })
            if (!json.status) throw Func.jsonFormat(json)
            const d = json.data
            let txt = ``
            txt += `◦  *Title* : ${d.title}\n`
            txt += `${d.content || d.description || ''}\n`
            conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
