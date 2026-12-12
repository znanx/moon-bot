module.exports = {
   help: ['anime', 'animeget'],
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
         if (command == 'anime') {
            if (!text) throw Func.example(usedPrefix, command, 'Spy x Family')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/anime', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            let list = json.data.result || json.data || []
            conn.animelist = conn.animelist ? conn.animelist : {}
            conn.animelist[m.chat] = list
            let txt = ``
            list.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Type* : ${v.type || '-'}\n`
               txt += `∘  *Score* : ${v.score || '-'}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}animeget <number>* for details.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.animelist?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached anime list. Use *${usedPrefix}anime* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/anime/get', {
               url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data
            let txt = ``
            txt += `◦  *Title* : ${d.title}\n`
            txt += `◦  *Category* : ${d.category || '-'}\n`
            txt += `◦  *Score* : ${d.score || '-'}\n`
            txt += `◦  *Genre* : ${d.genre || '-'}\n`
            txt += `◦  *Studio* : ${d.studio || '-'}\n`
            txt += `◦  *Season* : ${d.season || '-'}\n`
            txt += `◦  *Duration* : ${d.duration || '-'}\n`
            txt += `◦  *Total Episodes* : ${d.total_eps || '-'}\n`
            txt += `◦  *Published* : ${d.published || '-'}\n`
            txt += `${d.sinopsis || '-'}\n`
            if ((d.download || []).length) {
               txt += `*Download Links*\n`
               d.download.map(v => {
                  txt += `∘  *${v.provider}* : ${v.url}\n`
               })
               txt += `\n`
            }
            if (d.thumbnail) conn.sendFile(m.chat, d.thumbnail, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}