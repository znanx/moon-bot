module.exports = {
   help: ['wattpad', 'wattpadread'],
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
         if (command == 'wattpad') {
            if (!text) throw Func.example(usedPrefix, command, 'dongeng')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/wattpad', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.wattpadlist = conn.wattpadlist ? conn.wattpadlist : {}
            conn.wattpadlist[m.chat] = json.data
            let txt = ``
            json.data.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Author* : ${v.user || '-'}\n`
               txt += `∘  *Reads* : ${v.readCount || '-'} | *Votes* : ${v.voteCount || '-'}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
                        conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, 'https://www.wattpad.com/248440415-dongeng-peri-buruk-rupa-9')
            if (!/^https?:\/\//.test(text.trim())) throw Func.texted('bold', '🚩 Provide a wattpad part URL.')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/wattpad/read', {
               url: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let txt = ``
            txt += `◦  *Title* : ${d.title || '-'}\n`
            txt += `◦  *Part* : ${d.part || '-'}\n`
            txt += `◦  *Author* : ${d.by || '-'}\n`
            txt += `◦  *Category* : ${d.category || '-'}\n`
            txt += `◦  *Reads* : ${d.reads || '-'} | *Votes* : ${d.votes || '-'}\n`
            txt += `${d.content || '-'}\n`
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