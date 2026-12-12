module.exports = {
   help: ['snackvideo'],
   aliases: ['snack'],
   use: 'link',
   tags: 'downloader',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      args,
      Func
   }) => {
      try {
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://sck.io/p/jiv-dwZX')
         if (!/https?:\/\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/snackvideo', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         if (!json.data?.url) throw Func.texted('bold', '🚩 No video found.')
         conn.sendFile(m.chat, json.data.url, Func.filename('mp4'), '', m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
