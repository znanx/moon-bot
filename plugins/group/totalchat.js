module.exports = {
   help: ['totalchat', 'resettc'],
   use: 'totalchat',
   tags: 'group',
   run: async (m, {
      conn,
      command,
      participants,
      groupSet,
      Func
   }) => {
      try {
         const members = groupSet?.member || {}
         const participantJids = new Set(participants.map(v => conn.decodeJid(v.phoneNumber || v.id)).filter(Boolean))
         if (command === 'totalchat') {
            const data = Object.entries(members).filter(([jid, member]) => participantJids.has(conn.decodeJid(jid)) && member.chat > 0).map(([jid, member]) => ({
               jid,
               count: member.chat
            }))
            if (!data.length) return conn.reply(m.chat, Func.texted('bold', `🚩 There is no chat for this group yet.`), m)
            return conn.reply(m.chat, data.sort((a, b) => b.count - a.count).map(v => `- @${conn.decodeJid(v.jid).replace(/@.+/, '')} : ${v.count}`).join('\n'), m)
         } else if (command === 'resettc') {
            for (const jid of Object.keys(members)) {
               if (participantJids.has(conn.decodeJid(jid))) {
                  members[jid].chat = 0
               } else {
                  delete members[jid]
               }
            }
            return conn.reply(m.chat, Func.texted('bold', `🚩 Total chat has been reset.`), m)
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false,
   group: true
}
