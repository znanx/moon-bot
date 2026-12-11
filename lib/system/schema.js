const init = new (require('./init'))
const { models } = require('./models')

module.exports = (m, env) => {
   const user = global.db.users[m.sender]
   if (user) {
      init.execute(user, models.users, {
         lid: m.sender?.endsWith('lid') ? m.sender : null,
         name: m.pushName,
         limit: env.limit,
      })
   } else {
      global.db.users[m.sender] = {
         lid: m.sender?.endsWith('lid') ? m.sender : null,
         name: m.pushName,
         limit: env.limit,
         ...(init.getModel(models?.users || {}))
      }
   }

   if (m.isGroup) {
      const group = global.db.groups[m.chat]
      if (group) {
         init.execute(group, models.groups)
      } else {
         global.db.groups[m.chat] = {
            ...(init.getModel(models?.groups || {}))
         }
      }
   }

   const chat = global.db.chats[m.chat]
   if (chat) {
      init.execute(chat, models.chats)
   } else {
      global.db.chats[m.chat] = {
         ...(init.getModel(models?.chats || {}))
      }
   }

   let setting = global.db.setting
   if (!setting) {
      global.db.setting = {
         ...(init.getModel(models?.setting || {}))
      }
   } else {
      /** backfill field setting baru dari models tanpa menimpa nilai lama */
      init.execute(setting, models.setting)
   }
}
