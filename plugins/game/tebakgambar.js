module.exports = [{
   help: ['tebakgambar'],
   aliases: ['tebakgambarhint', 'tebakgambarskip'],
   tags: 'game',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      env,
      Func
   }) => {
      conn.tebakgambar = conn.tebakgambar ? conn.tebakgambar : {}
      let id = m.chat
      if (command == 'tebakgambar') {
         if (id in conn.tebakgambar) return conn.reply(m.chat, 'There are still unanswered questions.', conn.tebakgambar[id][0])
         let json = await Api.get('/game/tebakgambar')
         if (!json.status) return conn.reply(m.chat, Func.jsonFormat(json), m)
         let image = await conn.sendFile(m.chat, json.data.image, 'image.jpg', '', m)
         let txt = `What is the answer shown in this picture?`
         txt += `Timeout : [ *${env.timer / 1000 / 60} minutes* ]\n`
         txt += `Reply to this message to respond, send *${usedPrefix}tebakgambarhint* for help, and *${usedPrefix}tebakgambarskip* to delete the game session.\n`
         conn.tebakgambar[id] = [
            await conn.reply(m.chat, txt, image),
            json,
            setTimeout(() => {
               if (conn.tebakgambar[id]) conn.reply(m.chat, `*Time's up!*, the answer is : *${json.data.answer}*`, conn.tebakgambar[id][0])
               delete conn.tebakgambar[id]
            }, env.timer)
         ]
      } else if (command == 'tebakgambarhint') {
         if (!(id in conn.tebakgambar)) return
         let clue = conn.tebakgambar[id][1].data.answer.replace(/[aiueo]/g, '_')
         conn.reply(m.chat, `Clue : *${clue}*`, m)
      } else if (command == 'tebakgambarskip') {
         if ((id in conn.tebakgambar)) return conn.reply(m.chat, `✅ The tebakgambar game session has been successfully deleted. The answer was : *${conn.tebakgambar[id][1].data.answer}*`, m).then(() => {
            clearTimeout(conn.tebakgambar[id][3])
            delete conn.tebakgambar[id]
         })
      }
   },
   limit: true,
   game: true,
   group: true,
   register: true
}, {
   run: async (m, {
      conn,
      body,
      users,
      env,
      Func
   }) => {
      try {
         let id = m.chat
         let reward = Func.randomInt(env.min_reward, env.max_reward)
         conn.tebakgambar = conn.tebakgambar ? conn.tebakgambar : {}
         if (m.quoted && /tebakgambarhint/i.test(m.quoted.text)) {
            if (!(id in conn.tebakgambar) && /tebakgambarskip/i.test(m.quoted.text)) return conn.reply(m.chat, 'The question has ended.', m)
            if (m.quoted.id == conn.tebakgambar[id][0].key.id) {
               if (['Timeout', ''].includes(body)) return !0
               let json = JSON.parse(JSON.stringify(conn.tebakgambar[id][1]))
               if (body.toLowerCase() == json.data.answer.toLowerCase().trim()) {
                  await m.reply(`✅ *+${Func.formatNumber(reward)}* Exp`).then(() => {
                     users.exp += reward
                     clearTimeout(conn.tebakgambar[id][3])
                     delete conn.tebakgambar[id]
                  })
               } else conn.reply(m.chat, '❌ Wrong!', m)
            }
         }
      } catch (e) {
         throw new Error(e)
      }
   },
   game: true,
   group: true
}]
