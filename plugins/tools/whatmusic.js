module.exports = {
   help: ['whatmusic'],
   aliases: ['findmusic', 'musik'],
   use: 'audio',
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
      let url
      if (text && /^https?:\/\//.test(text.trim())) url = text.trim()
      else {
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime || !/audio|video/.test(mime)) throw Func.texted('bold', `🚩 Reply an audio or video.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         url = cdn.data.url
      }
      if (!url) throw Func.texted('bold', `🚩 Reply an audio or video or send a link.`)
      conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/whatmusic', {
            audio_url: url
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data || {}
         const title = d.title || d.track || d.share?.subject || d.match?.title
         if (!title) throw Func.texted('bold', '🚩 No matching song found.')
         const artists = d.artists ? d.artists.map(v => v.name || v.alias).join(', ') : (d.artist || '-')
         let txt = ``
         txt += `◦  *Title* : ${title}\n`
         txt += `◦  *Artists* : ${artists}\n`
         txt += `◦  *Genre* : ${d.genres?.primary || d.primarygenrename || '-'}\n`
         if (d.album) txt += `◦  *Album* : ${d.album}`
         if (d.release || d.releaseDate) txt += `◦  *Release* : ${d.release || d.releaseDate}`
         if (d.url || d.share?.url) txt += `◦  *Link* : ${d.url || d.share.url}`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
