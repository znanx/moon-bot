module.exports = {
   help: ['dramabox', 'dramaboxget'],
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
         if (command == 'dramabox') {
            if (!text) throw Func.example(usedPrefix, command, 'ceo')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/dramabox', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            let list = json.data.suggestList || json.data.result || []
            conn.dramaboxlist = conn.dramaboxlist ? conn.dramaboxlist : {}
            conn.dramaboxlist[m.chat] = list
            let txt = ``
            list.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.bookName}\n`
               txt += `∘  *ID* : ${v.bookId}\n`
               txt += `∘  *Tags* : ${(v.tagNames || []).join(', ') || '-'}\n`
            })
            txt += `Type *${usedPrefix}dramaboxget <number>* for episode list.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.dramaboxlist?.[m.chat]
            let bookId = text.trim()
            if (/^\d+$/.test(bookId) && bookId.length < 8) {
               if (!list) throw Func.texted('bold', `🚩 No cached dramabox list. Use *${usedPrefix}dramabox* first.`)
               bookId = list[parseInt(bookId) - 1]?.bookId
               if (!bookId) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/dramabox/get', {
               book_id: bookId
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data
            let txt = ``
            txt += `◦  *Book ID* : ${d.bookId || bookId}\n`
            txt += `◦  *Total Episodes* : ${d.totalEpisodes || (d.episodes || []).length}\n`
            ;(d.episodes || []).slice(0, 20).map((v, i) => {
               txt += `*${i + 1}.* ${v.chapterName}\n`
            })
            txt += `\n`
            conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}