module.exports = {
   help: ['voicechanger', 'vcget', 'vclist'],
   use: 'audio',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         if (command == 'voicechanger') {
            if (!text) throw Func.example(usedPrefix, command, '378')
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime) throw Func.texted('bold', `🚩 Reply audio.`)
            if (!/audio\/|video\//.test(mime)) throw Func.texted('bold', `🚩 Only for audio.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            const json = await Api.get('/ai/voice/changer', {
               voice_id: text.trim(),
               audio_url: cdn.data.url
            })
            if (!json.status) throw Func.jsonFormat(json)
            let txt = ``
            txt += `◦  *Task ID* : ${json.data.task_id}\n`
            txt += `Type *${usedPrefix}vcget ${json.data.task_id}* to check the result.\n`
            conn.reply(m.chat, txt, m)
         }
         if (command == 'vclist') {
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/ai/voice/changer/list', {
               page: (/^\d+$/.test(text?.trim()) ? text.trim() : '1')
            })
            if (!json.status) throw Func.jsonFormat(json)
            let list = json.data.voices || []
            let txt = ``
            list.slice(0, 20).map((v, i) => {
               txt += `*${i + 1}.* ${v.name}\n`
               txt += `∘  *ID* : ${v.id}\n`
               txt += `∘  *Author* : ${v.author || '-'}\n`
            })
            conn.reply(m.chat, txt, m)
         }
         if (command == 'vcget') {
            if (!text) throw Func.example(usedPrefix, command, '40300d98-5e0f-4b7f-b96f-eb37bdd6214d')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/ai/voice/changer/get', {
               task_id: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            if (json.data.done && json.data.file_url) {
               conn.sendFile(m.chat, json.data.file_url, Func.filename('mp3'), '', m)
            } else {
               let txt = ``
               txt += `◦  *Done* : ${json.data.done ? 'Yes' : 'No'}\n`
               txt += `◦  *Progress* : ${json.data.progress || 0}%\n`
               conn.reply(m.chat, txt, m)
            }
         }
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
