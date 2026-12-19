module.exports = [{
   help: ['poll'],
   tags: 'example',
   run: async (m, {
      conn
   }) => {
      try {
         const votes = await Promise.all(
            Object.entries(global.db.users)
               .filter(([, v]) => v.name)
               .sort(([, a], [, b]) => (b.hit || 0) - (a.hit || 0))
               .slice(0, 8)
               .map(async ([jid, v]) => [
                  await conn.getNameV2(jid) || v.name,
                  v.hit || 0
               ])
         )
         conn.sendPollResult(m.chat, 'Top Users', votes, m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}, {
   help: ['pollimg'],
   tags: 'example',
   run: async (m, {
      conn
   }) => {
      try {
         const img = [
            { name: 'Loli 1', url: 'https://i.pinimg.com/736x/a6/fb/f8/a6fbf890fb340f8da62628f1baeb05cd.jpg' },
            { name: 'Loli 2', url: 'https://i.pinimg.com/736x/92/4d/cb/924dcb4de7d07aa0d1b807a70c4cd1ac.jpg' },
            { name: 'Loli 3', url: 'https://i.pinimg.com/1200x/88/41/e9/8841e963f1bb109dab297f79813ecd0b.jpg' },
            { name: 'Loli 4', url: 'https://i.pinimg.com/736x/40/42/45/404245db87832c845ced3964b8c07f8a.jpg' },
         ]
         conn.sendImgPoll(m.chat, 'Pilih salah satu', img, m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}]
