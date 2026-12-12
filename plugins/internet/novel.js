module.exports = {
   help: ['novel', 'novelget', 'novelread'],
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
         if (command == 'novel') {
            if (!text) throw Func.example(usedPrefix, command, 'love')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/novel', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.novellist = conn.novellist ? conn.novellist : {}
            conn.novellist[m.chat] = json.records || json.data || []
            let txt = ``
            ;(json.records || []).slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.bookName}\n`
               txt += `∘  *Author* : ${v.pseudonym || '-'}\n`
               txt += `∘  *Rating* : ${v.ratings || '-'} | *Chapters* : ${v.chapterCount || '-'}\n`
               txt += `∘  *ID* : ${v.bookId || '-'}\n`
            })
            txt += `Type *${usedPrefix}novelget <number or id>* for details.\n`
            conn.reply(m.chat, txt, m)
         } else if (command == 'novelget') {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.novellist?.[m.chat]
            let bookid = text.trim()
            if (/^\d+$/.test(bookid) && bookid.length < 8) {
               if (!list) throw Func.texted('bold', `🚩 No cached novel list. Use *${usedPrefix}novel* first.`)
               bookid = list[parseInt(bookid) - 1]?.bookId
               if (!bookid) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/novel/get', {
               bookid
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let txt = ``
            txt += `◦  *Title* : ${d.bookName || '-'}\n`
            txt += `◦  *Author* : ${d.pseudonym || '-'}\n`
            txt += `◦  *Rating* : ${d.ratings || '-'}\n`
            txt += `◦  *Chapters* : ${d.chapterCount || '-'}\n`
            txt += `◦  *Words* : ${d.totalWords || '-'}\n`
            txt += `◦  *Status* : ${d.writeStatus || '-'}\n`
            txt += `◦  *Last Chapter* : ${d.lastChapterName || '-'}\n`
            txt += `◦  *Genres* : ${(d.genreNames || []).join(', ') || '-'}\n`
            txt += `${d.introduction || '-'}\n`
            if (d.cover) conn.sendFile(m.chat, d.cover, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '31000128465')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/novel/read', {
               bookid: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let book = d.book || d
            let txt = ``
            txt += `◦  *Title* : ${book.bookName || '-'}\n`
            txt += `◦  *Author* : ${book.pseudonym || '-'}\n`
            txt += `◦  *Rating* : ${book.ratings || '-'}\n`
            txt += `◦  *Chapters* : ${book.chapterCount || '-'}\n`
            txt += `◦  *Last Chapter* : ${book.lastChapterName || '-'}\n`
            txt += `${book.introduction || d.seoReadersTdk?.toReadersContent || '-'}\n`
            if ((d.latestUpdateList || []).length) {
               txt += `*Latest Updates*\n`
               d.latestUpdateList.slice(0, 5).map(v => {
                  txt += `∘  ${v.chapterName || v.name || '-'}\n`
               })
               txt += `\n`
            }
            if (book.cover) conn.sendFile(m.chat, book.cover, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}