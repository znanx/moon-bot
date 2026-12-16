module.exports = {
   help: ['claim'],
   tags: 'user',
   run: async (m, {
      conn,
      users,
      Func
   }) => {
      try {
         let timeClaim = 3600000
         let claimed = new Date(users.lastclaim + timeClaim)
         let timeout = claimed - new Date()
         let point = Func.randomInt(1, 1000)
         if (new Date - users.lastclaim > timeClaim) {
            conn.reply(m.chat, Func.texted('bold', `🎉 Congratulations!, you got +${Func.formatNumber(point)} exp.`), m)
            users.exp += point
            users.lastclaim = new Date() * 1
         } else {
            conn.reply(m.chat, `*You have claimed, you can reclaim in the next hour.*\n\n*Timeout : [ ${Func.toTime(timeout)} ]*`, m)
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}
