module.exports = {
   help: ['capcutsearch'],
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
         if (!text) throw Func.example(usedPrefix, command, 'Dj komang')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/searching/capcut', {
            q: text
         })
         if (!json.status) throw Func.jsonFormat(json)
         let templates = json.data?.video_templates || json.data || []
         if (!templates.length) throw Func.texted('bold', '🚩 No templates found.')
         let txt = ``
         templates.slice(0, 5).map((v, i) => {
            txt += `*${i + 1}.* ${(v.short_title || v.title || '-').split('\n')[0]}\n`
            txt += `∘  *Author* : ${v.author?.name || '-'}\n`
            txt += `∘  *Duration* : ${v.duration ? Math.round(v.duration / 1000) + 's' : '-'}\n`
            txt += `∘  *Uses* : ${v.usage_amount || v.play_amount || '-'}\n`
            txt += `∘  *Likes* : ${v.like_count || '-'}\n`
         })
         let first = templates[0]
         if (first?.template_url) txt += `◦  *Template* : ${first.template_url}`
         let vid = first?.video_url
         if (vid) conn.sendFile(m.chat, vid, Func.filename('mp4'), txt, m)
         else conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}