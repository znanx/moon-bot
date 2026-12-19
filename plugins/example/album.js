module.exports = [{
   help: ['album'],
   tags: 'example',
   run: async (m, {
      conn,
      setting
   }) => {
      try {
         await conn.sendAlbumMessageV2(m.chat, [
            { image: { url: setting.cover } },
            { image: { url: 'https://i.pinimg.com/736x/a6/fb/f8/a6fbf890fb340f8da62628f1baeb05cd.jpg' } }
         ], { quoted: m })
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}, {
   help: ['album-motion'],
   tags: 'example',
   run: async (m, {
      conn,
      setting
   }) => {
      try {
         await conn.sendAlbumMessageV2(m.chat, [
            { image: { url: setting.cover } },
            { video: { url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' }, motion: true }
         ], { quoted: m })
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}]
