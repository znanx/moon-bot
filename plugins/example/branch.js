/**
 * This is an example of 3 plugins in one file, consisting of 2 command plugins and 1 non-command plugin.
 */
module.exports = [{
   help: ['branch-1'],
   tags: 'example',
   run: async (m, {
      conn,
      Func
   }) => {
      try {
         conn.reply(m.chat, 'Hi!, this is from branch-1', m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false,
   group: true
}, {
   help: ['branch-2'],
   tags: 'example',
   run: async (m, {
      conn,
      Func
   }) => {
      try {
         conn.reply(m.chat, 'Hi!, this is from branch-2', m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false,
   private: true
}, {
   run: async (m, {
      conn,
      body,
      Func
   }) => {
      try {
         if (/^\s*(?:terima\s*kasih|terimakasih|makas[iyh]+|makaciw|makacih|tr?im?s|trims|thx|t[hx]+|tqs|thanks?|thankz?|ten[kc]yu|tankyu)\s*$/i.test(body)) {
            m.reply('Sama-Sama 😁')
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false
}]
