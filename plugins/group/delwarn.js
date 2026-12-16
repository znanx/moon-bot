module.exports = {
   help: ['delwarn'],
   tags: 'group',
   run: async (m, {
      conn,
      users,
      groupSet,
      Func
   }) => {
      try {
         let check = (m.isGroup) ? groupSet?.member[m.sender] : users
         let forExp = ((50 / 100) * users.exp).toFixed(0)
         let forLimit = ((50 / 100) * users.limit).toFixed(0)
         if (!check || check.warning == 0) return conn.reply(m.chat, Func.texted('bold', `❌ You have no warning points.`), m)
         if (users.exp < forExp || users.limit < forLimit) return conn.reply(m.chat, Func.texted('bold', `❌ The assets you have are not enough to remove the warning points.`), m)
         users.exp -= forExp
         users.limit -= forLimit
         check.warning -= 1
         let teks = '- ' + Func.h2k(forExp) + ' Exp (-50%)\n'
         teks += '- ' + Func.h2k(forLimit) + ' Limit (-50%)\n'
         teks += '*Successfully removed 1 warning point.*'
         return conn.reply(m.chat, teks, m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}
