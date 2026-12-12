module.exports = {
   help: ['reminivid', 'reminividstatus'],
   use: 'video',
   tags: 'tools',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         if (command == 'reminividstatus') {
            if (!text) throw Func.example(usedPrefix, command, 'task_id from /reminivid')
            conn.sendReact(m.chat, '🕒', m.key)
            const json = await Api.get('/tools/remini/video/status', {
               task_id: text.trim()
            })
            if (!json.status) throw Func.jsonFormat(json)
            const d = json.data || {}
            const resultUrl = d.url || d.video_url || d.result?.url
            if (resultUrl) {
               conn.sendReact(m.chat, '✅', m.key)
               conn.sendFile(m.chat, resultUrl, 'ReminiVid - ' + Func.randomString(10) + '.mp4', '', m, {
                  document: true
               })
            } else {
               let txt = ``
               txt += `◦  *Task ID* : ${text.trim()}\n`
               txt += `◦  *Status* : ${d.status || d.state || 'processing'}\n`
               conn.reply(m.chat, txt, m)
            }
            return
         }
         let url
         if (text && /^https?:\/\//.test(text.trim())) url = text.trim()
         else {
            let q = m.quoted ? m.quoted : m
            let mime = (q.msg || q).mimetype || ''
            if (!mime || !/video/.test(mime)) throw Func.texted('bold', `🚩 Reply a video.`)
            conn.sendReact(m.chat, '🕒', m.key)
            const cdn = await Scraper.uploader(await q.download())
            if (!cdn.status) throw Func.jsonFormat(cdn)
            url = cdn.data.url
         }
         if (!url) throw Func.texted('bold', `🚩 Reply a video or send a link.`)
         const resolution = text && /\b(480p|720p|1080p|1k|2k)\b/i.test(text) ? text.match(/\b(480p|720p|1080p|1k|2k)\b/i)[1] : '1k'
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.post('/tools/remini/video', {
            video_url: url,
            resolution
         })
         if (!json.status) throw Func.jsonFormat(json)
         const task_id = json.data?.task_id || json.data?.reqid
         if (task_id) {
            conn.reminivid = conn.reminivid ? conn.reminivid : {}
            conn.reminivid[m.chat] = task_id
         }
         let txt = ``
         txt += `◦  *Task ID* : ${task_id || '-'}\n`
         txt += `◦  *Resolution* : ${resolution}\n`
         txt += `◦  *Status* : Task created, check with ${usedPrefix}reminividstatus ${task_id || ''}\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
