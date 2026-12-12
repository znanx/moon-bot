module.exports = {
   help: ['apksearch', 'apkget'],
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
         if (command == 'apksearch') {
            if (!text) throw Func.example(usedPrefix, command, 'acode')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/apk', {
               q: text
            })
            if (!json.status) throw Func.jsonFormat(json)
            let list = json.data?.result || json.data || []
            conn.apklist = conn.apklist ? conn.apklist : {}
            conn.apklist[m.chat] = list
            let txt = ``
            list.slice(0, 10).map((v, i) => {
               txt += `*${i + 1}.* ${v.title}\n`
               txt += `∘  *Size* : ${v.size || '-'} | *Rating* : ${v.rating || '-'}\n`
               txt += `∘  *Downloads* : ${v.download || '-'}\n`
            })
            txt += `Type *${usedPrefix}apkget <number>* for details.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '1')
            const list = conn.apklist?.[m.chat]
            let url = text
            if (/^\d+$/.test(text.trim())) {
               if (!list) throw Func.texted('bold', `🚩 No cached apk list. Use *${usedPrefix}apksearch* first.`)
               url = list[parseInt(text.trim()) - 1]?.url
               if (!url) throw Func.texted('bold', '🚩 Invalid number.')
            }
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/searching/apk/get', {
               url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || json
            let txt = ``
            txt += `◦  *Name* : ${d.title || d.name || '-'}\n`
            txt += `◦  *Version* : ${d.version || '-'}\n`
            txt += `◦  *Size* : ${d.size || '-'}\n`
            txt += `◦  *Rating* : ${d.rating || '-'}\n`
            if (d.description) txt += `${d.description}`
            if (d.download || d.link) txt += `◦  *Download* : ${d.download || d.link}`
            if (d.icon || d.thumbnail) conn.sendFile(m.chat, d.icon || d.thumbnail, Func.filename('jpg'), txt, m)
            else conn.reply(m.chat, txt, m)
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}