module.exports = {
   help: ['film', 'filmget'],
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
         if (command == 'film') {
            if (!text) throw Func.example(usedPrefix, command, 'zootopia')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/film', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.filmlist = conn.filmlist ? conn.filmlist : {}
            conn.filmlist[m.chat] = json.data
            let txt = ``
            json.data.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Quality* : ${v.quality || '-'}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}filmget <number>* for details.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.filmlist?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached film list. Use *${usedPrefix}film* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/film/get', {
               url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data
            let txt = ``
            txt += `◦  *Title* : ${d.title || '-'}\n`
            txt += `◦  *Genre* : ${(d.genre || []).join(', ') || '-'}\n`
            txt += `◦  *Status* : ${d.status || '-'}\n`
            txt += `◦  *Release* : ${d.release || '-'}\n`
            txt += `◦  *Duration* : ${d.duration || '-'}\n`
            txt += `◦  *Country* : ${d.country || '-'}\n`
            txt += `◦  *Director* : ${d.director || '-'}\n`
            txt += `◦  *Stars* : ${(d.stars || []).join(', ') || '-'}\n`
            txt += `◦  *Quality* : ${d.quality || '-'}\n`
            txt += `◦  *Score* : ${d.score || '-'}\n`
            txt += `${d.sinopsis || '-'}\n`
            if ((d.download || []).length) {
               txt += `*Download Links*\n`
               d.download.map(v => {
                  txt += `∘  *${v.provider || v.quality || 'Link'}* : ${v.url}\n`
               })
               txt += `\n`
            }
            conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}