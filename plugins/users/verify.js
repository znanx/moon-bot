const { createHash } = require('crypto')
let Reg = /\|?(.*)([.|] *?)([0-9]*)$/i

module.exports = [{
   help: ['reg'],
   aliases: ['register', 'daftar'],
   use: 'name.age',
   tags: 'user',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      users,
      Func
   }) => {
      try {
         if (users.registered === true) return conn.reply(m.chat, Func.texted('bold', '❌ Your number is already registered.'), m)
         if (!Reg.test(text)) return conn.reply(m.chat, Func.example(usedPrefix, command, 'kasumi.17'), m)
         let [_, name, splitter, age] = text.match(Reg)
         if (!name) return conn.reply(m.chat, Func.texted('bold', '❌ Enter your name.'), m)
         if (Object.entries(global.db.users).some(([jid, v]) => jid !== m.sender && v?.name?.trim().toLowerCase() === name.trim().toLowerCase())) return conn.reply(m.chat, Func.texted('bold', '❌ This name is already taken. Please use another name.'), m)
         if (!age) return conn.reply(m.chat, Func.texted('bold', '❌ Enter your age.'), m)
         age = parseInt(age)
         if (name.length > 20) return conn.reply(m.chat, Func.texted('bold', '❌ Name is too long.'), m)
         if (age > 80) return conn.reply(m.chat, Func.texted('bold', '❌ Age is too old.'), m)
         if (age < 5) return conn.reply(m.chat, Func.texted('bold', '❌ Age is too young.'), m)
         let sn = createHash('md5').update(m.sender).digest('hex')
         let capt = `✅ Registered successfully\n\n`
         capt += `◎ *Name :* ${name}\n`
         capt += `◎ *Age :* ${age}\n`
         capt += `◎ *SN :* ${sn}\n\n`
         capt += `+ 100 limit\n`
         capt += `+ 20.000 exp`
         conn.reply(m.chat, capt, m).then(() => {
            users.name = name.trim()
            users.age = age
            users.reg_time = Date.now()
            users.registered = true
            users.limit += 100
            users.exp += 20000
         })
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   private: false,
   error: false
}, {
   help: ['unreg'],
   use: 'serial number',
   tags: 'user',
   run: async (m, {
      conn,
      text,
      users,
      Func
   }) => {
      try {
         if (!text) return conn.reply(m.chat, Func.texted('bold', '❌ Enter your serial number'), m)
         let sn = createHash('md5').update(m.sender).digest('hex')
         if (text !== sn) return conn.reply(m.chat, Func.texted('bold', '❌ Wrong serial number'), m)
         let timeReg = 1296000000
         let unregs = users.reg_time + timeReg
         let timeout = unregs - Date.now()
         if (Date.now() - users.reg_time > timeReg) {
            users.reg_time = -1
            users.age = 0
            users.registered = false
            m.reply('✅ Successfully unregistered')
         } else {
            conn.reply(m.chat, `❌ You have already canceled your registration, you can do it again within the next 15 days.\n\nTimeout : [ ${Func.toTime(timeout)} ]`, m)
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   register: true,
   private: true,
   error: false
}, {
   help: ['ceksn'],
   aliases: ['sn'],
   tags: 'user',
   run: async (m, {
      conn,
      Func
   }) => {
      try {
         let sn = createHash('md5').update(m.sender).digest('hex')
         conn.reply(m.chat, `Sn kamu : ${sn}`, m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   register: true,
   private: true,
   error: false
}]
