module.exports = {
   help: ['spack'],
   tags: 'example',
   run: async (m, {
      conn,
      setting
   }) => {
      try {
         conn.sendReact(m.chat, '🕒', m.key)

         const stickers = [
            'https://i.pinimg.com/736x/84/2b/14/842b14c54213c8115324d1efad21bb3e.jpg',
            'https://i.pinimg.com/736x/30/82/35/3082351c533bd4e27a2fa569f652ff8a.jpg',
            'https://i.pinimg.com/736x/f0/e6/c7/f0e6c7be15e45d0e4e758565735a024e.jpg',
            'https://i.pinimg.com/736x/4a/4c/e0/4a4ce081e6d12ab0a860fdfb4a7c89a7.jpg',
         ]

         conn.sendStickerPack(m.chat, stickers, m, {
            name: 'Patrick Stickers',
            publisher: setting.sk_author,
            description: `${stickers.length} Stickers`,
            cover: './src/image/thumbnail.jpg'
         })
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}
