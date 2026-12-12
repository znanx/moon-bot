module.exports = {
   help: ['resep', 'resepget'],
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
         if (command == 'resep') {
            if (!text) throw Func.example(usedPrefix, command, 'Nasi padang')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/resep', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            conn.resep = conn.resep ? conn.resep : {}
            conn.resep[m.chat] = json.data
            let txt = ``
            json.data.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Link* : ${v.url}\n`
            })
            txt += `Type *${usedPrefix}resepget <number>* to read the recipe.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.resep?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached recipe list. Use *${usedPrefix}resep* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/resep/get', {
               url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data
            let txt = ``
            txt += `◦  *Title* : ${d.title}\n`
            txt += `◦  *Duration* : ${d.timeout || '-'}\n`
            txt += `◦  *Servings* : ${d.result || '-'}\n`
            txt += `◦  *Difficulty* : ${d.difficulty || '-'}\n`
            txt += `*Ingredients*\n${d.material || '-'}\n`
            txt += `*Steps*\n${d.steps || '-'}\n`
            if (d.thumb) conn.sendFile(m.chat, d.thumb, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}