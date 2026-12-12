module.exports = {
   help: ['comic', 'comicget', 'comicread'],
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
         if (command == 'comic') {
            if (!text) throw Func.example(usedPrefix, command, 'Kimetsu no Yaiba')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/comic', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.comiclist = conn.comiclist ? conn.comiclist : {}
            conn.comiclist[m.chat] = json.data
            let txt = ``
            json.data.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Latest* : ${v.chapter_latest || '-'}\n`
               txt += `∘  *Updated* : ${v.updated || '-'}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}comicget <number>* for chapter list.\n`
            conn.reply(m.chat, txt, m)
         } else if (command == 'comicget') {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.comiclist?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached comic list. Use *${usedPrefix}comic* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/comic/get', {
               url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let txt = ``
            txt += `◦  *Title* : ${d.title || '-'}\n`
            txt += `◦  *Genres* : ${(d.genres || []).join(', ') || '-'}\n`
            txt += `◦  *Total Chapters* : ${(d.chapters || []).length}\n`
            txt += `${d.synopsis || d.synopsisAll?.[0] || '-'}\n`
            txt += `*Chapters*\n`
            ;(d.chapters || []).slice(0, 15).map(v => {
               txt += `∘  ${v.chapterName} (${v.date || '-'})\n`
               txt += `     ${v.chapterUrl}\n`
            })
            txt += `\n`
            if (d.thumbnail) conn.sendFile(m.chat, d.thumbnail, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, 'https://komiku.org/kimetsu-no-yaiba-chapter-189-5/')
            if (!/^https?:\/\//.test(text.trim())) throw Func.texted('bold', '🚩 Provide a chapter URL.')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/comic/read', {
               url: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let images = (d.images || []).map(v => v.url).filter(Boolean)
            if (!images.length) throw Func.texted('bold', '🚩 No images found for this chapter.')
            for (let i = 0; i < Math.min(images.length, 10); i++) {
               let caption = ``
               caption += `◦  *Page* : ${i + 1} / ${images.length}\n`
               conn.sendFile(m.chat, images[i], Func.filename('jpg'), caption, m)
               await Func.delay(2000)
            }
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}