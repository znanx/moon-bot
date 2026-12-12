module.exports = {
   help: ['coffee', 'image'],
   tags: 'random',
   run: async (m, {
      conn,
      command,
      Func
   }) => {
      try {
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/random/' + command)
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         if (!d.url) throw Func.texted('bold', '🚩 No image found.')
         let teks = ``
         teks += `   ◦  *Type* : ${command == 'coffee' ? 'Coffee' : 'Image'}\n`
         if (command == 'image') {
            teks += `   ◦  *Title* : ${d.title || '-'}\n`
            teks += `   ◦  *Author* : ${d.username || '-'}\n`
            teks += `   ◦  *Resolution* : ${d.width || '-'}x${d.height || '-'}\n`
         } else {
            teks += `   ◦  *Size* : ${d.size || '-'}\n`
         }
         teks += `\n`
         conn.sendFile(m.chat, d.url, Func.filename('jpg'), teks, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
