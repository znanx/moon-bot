module.exports = {
   help: ['telesticker'],
   aliases: ['tsticker'],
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
         if (!args[0]) throw Func.example(usedPrefix, command, 'https://t.me/addstickers/MetalHog')
         if (!/https?:\/\/t\.me\/addstickers\/.+/i.test(args[0].trim())) throw global.status.invalid
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/downloader/telesticker', {
            url: args[0].trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const items = json.data?.result || []
         if (!items.length) throw Func.texted('bold', '🚩 No sticker found in this pack.')
         conn.reply(m.chat, Func.texted('bold', `🚩 Sending ${items.length} sticker(s), please wait...`), m)
         for (const item of items) {
            if (!item.url) continue
            await conn.sendFile(m.chat, item.url, Func.filename(/webp/.test(item.type) ? 'webp' : 'jpg'), '', m)
         }
         conn.sendReact(m.chat, '✅', m.key)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
