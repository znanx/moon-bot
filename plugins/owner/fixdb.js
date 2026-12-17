const { models } = require('../../lib/system/models.js')

module.exports = {
   help: ['fixdb'],
   tags: 'owner',
   run: async (m, {
      conn,
      setting
   }) => {
      try {
         const isObject = v => v && typeof v === 'object' && !Array.isArray(v)

         const clone = v => {
            try {
               return structuredClone(v)
            } catch {
               return JSON.parse(JSON.stringify(v))
            }
         }

         const validate = (target, source) => {
            if (!target || !source) return
            for (const key in source) {
               if (isObject(source[key])) {
                  if (!isObject(target[key])) target[key] = clone(source[key])
                  else validate(target[key], source[key])
               } else if (target[key] == null) {
                  target[key] = clone(source[key])
               }
            }
         }

         const syncCollection = (collection, schema) => {
            if (!collection || !schema) return 0
            const items = Object.values(collection)
            for (const item of items) {
               if (isObject(item)) validate(item, schema)
            }
            return items.length
         }

         const modelUser = models.users || models.user
         const modelGroup = models.groups || models.group
         const modelChat = models.chats || models.chat
         const modelSetting = models.setting || models.settings
         const modelMember = typeof models.member === 'function' ? models.member() : models.member

         let gCount = 0
         let mCount = 0

         for (const group of Object.values(global.db.groups || {})) {
            if (!isObject(group)) continue
            validate(group, modelGroup)
            gCount++

            if (isObject(group.member)) {
               for (const [jid, member] of Object.entries(group.member)) {
                  if (!isObject(member)) continue
                  if (modelMember) validate(member, modelMember)
                  if (!member.jid) member.jid = jid
                  mCount++
               }
            }
         }

         const uCount = syncCollection(global.db.users, modelUser)
         const cCount = syncCollection(global.db.chats, modelChat)

         if (setting && modelSetting) validate(setting, modelSetting)

         let pr = `✅ *Database successfully synchronized* :\n\n`
         pr += `┌  ◎  Users : ${uCount}\n`
         pr += `│  ◎  Groups : ${gCount} (${mCount} Members)\n`
         pr += `│  ◎  Chats : ${cCount}\n`
         pr += `└  ◎  Settings : Updated`
         m.reply(pr)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   owner: true,
   error: false
}
