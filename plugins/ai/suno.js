module.exports = {
   help: ['suno', 'sunoget'],
   use: 'prompt',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (command == 'suno') {
            if (!text) throw Func.example(usedPrefix, command, '[Verse] Chrome gleam on wet streets | Neon Nights | Electro Pop')
            let [prompt, title, style] = text.split` | `
            if (!prompt) throw Func.texted('bold', `🚩 Song prompt is required.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/ai/suno/create', {
               prompt,
               title: title || 'Moon Bot Song',
               style: style || 'Pop',
               instrumen: 'false'
            })
            if (!json.status) throw Func.jsonFormat(json)
            let txt = ``
            txt += `◦  *Task ID* : ${json.data.task_id}\n`
            txt += `Type *${usedPrefix}sunoget ${json.data.task_id}* to check the result.\n`
            conn.reply(m.chat, txt, m)
         } else {
            if (!text) throw Func.example(usedPrefix, command, '9f6cb52774ef99c7.F08r...')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/ai/suno/get', {
               id: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            let d = json.data || {}
            let audios = Array.isArray(d) ? d : (d.audios || d.data || [])
            let found = 0
            for (let a of audios) {
               let url = a.audio_url || a.url || (typeof a == 'string' ? a : null)
               if (!url) continue
               found++
               conn.sendFile(m.chat, url, Func.filename('mp3'), '', m)
               await Func.delay(1500)
            }
            if (!found) {
               let txt = `${Func.jsonFormat(json)}`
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
