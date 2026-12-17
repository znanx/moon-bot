const cache = new Map()

module.exports = [{
   help: ['pinchatsearch'],
   aliases: ['pcs'],
   use: 'text',
   tags: 'admin',
   run: async (m, {
      conn,
      text,
      usedPrefix,
      command,
      Func,
      store
   }) => {
      try {
         if (!text) return conn.reply(m.chat, Func.example(usedPrefix, command, 'hey there im using whatsapp'), m)
         await conn.sendReact(m.chat, '🕒', m.key)

         const messages = await (
            typeof store.loadMessages === 'function'
               ? store.loadMessages(m.chat, 500)
               : store.messages?.[m.chat] || []
         )

         const results = (Array.isArray(messages) ? messages : Object.values(messages || {}))
            .filter(v => getText(v).toLowerCase().includes(text.toLowerCase()) && v.key?.id)
            .sort((a, b) => Number(b.messageTimestamp?.toNumber?.() || b.messageTimestamp || 0) - Number(a.messageTimestamp?.toNumber?.() || a.messageTimestamp || 0))
            .slice(0, 20)
            .map(v => ({
               key: v.key,
               name: v.pushName || store.contacts?.[v.key.participant || v.key.remoteJid]?.name || (v.key.participant || v.key.remoteJid || '').split('@')[0],
               text: getText(v)
            }))
            
         if (!results.length) return conn.reply(m.chat, `❌ Message "${text}" not found.`, m)

         let txt = `⼷ *Pinchat Search*\n\n`
         txt += `◎ *Query* : ${text}\n`
         txt += `◎ *Found* : ${results.length}\n\n`
         txt += results.map((v, i) => `${i + 1}. ${v.name}\n   Message : ${v.text.replace(/\n/g, ' ').slice(0, 180)}`).join('\n\n')
         txt += `\n\nReply to this message to select a number.`
         const sent = await conn.reply(m.chat, txt, m)
         const id = sent?.key?.id || sent?.id
         if (!id) return

         for (const [key, value] of cache) {
            if (Date.now() - value.time > 600000) cache.delete(key)
         }

         cache.set(`${m.chat}:${id}`, {
            results,
            time: Date.now()
         })
         if (cache.size > 100) cache.delete(cache.keys().next().value)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   group: true,
   admin: true,
   botAdmin: true,
   error: false
}, {
   help: ['pinchat', 'unpinchat'],
   aliases: ['pc', 'upc'],
   use: 'number / duration / reply',
   tags: 'admin',
   run: async (m, {
      conn,
      args,
      usedPrefix,
      command,
      Func
   }) => {
      try {
         if (!m.quoted) return conn.reply(m.chat, ['unpinchat', 'upc'].includes(command) ? '🚩 Reply to a search result and enter its number, or reply directly to the message you want to unpin.' : explain(usedPrefix, command), m)
         await conn.sendReact(m.chat, '🕒', m.key)
         const json = getTarget(m, conn, args, ['unpinchat', 'upc'].includes(command))
         if (json.error) return conn.reply(m.chat, `❌ ${json.error}`, m)
         if (['unpinchat', 'upc'].includes(command)) {
            await conn.sendMessage(m.chat, {
               pin: json.key,
               type: 2
            })
            return conn.reply(m.chat, `✅ Successfully unpinned the message!`, m)
         } else if (['pinchat', 'pc'].includes(command)) {
            const duration = String(json.duration).toLowerCase()
            if (!durations[duration]) return conn.reply(m.chat, `❌ Available duration :\n\n◎ 24h\n◎ 7d\n◎ 30d`, m)
            await conn.sendMessage(m.chat, {
               pin: json.key,
               type: 1,
               time: durations[duration]
            })
            cache.delete(`${m.chat}:${json?.key ?? m.quoted.id}`)
            return conn.reply(m.chat, `✅ Successfully pinned message!`, m)
         }
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   group: true,
   admin: true,
   botAdmin: true,
   error: false
}]

const explain = (prefix, cmd) => {
   let teks = `• *Example* :\n\n`
   teks += `${prefix + cmd} 7d (reply chat)\n`
   teks += `${prefix + cmd} 1 7d (reply chat search)`
   return teks
}

const durations = {
   '24h': 86400,
   '7d': 604800,
   '30d': 2592000
}

const getText = msg => {
   let m = msg?.message || msg || {}
   while (m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message) {
      m = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message
   }
   return (m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || m.documentMessage?.caption || '').trim()
}

const getTarget = (m, conn, args, unpin) => {
   const id = m.quoted?.key?.id ?? m.quoted?.id
   const list = cache.get(`${m.chat}:${id}`)
   if (list) {
      const item = list.results[Number(args[0]) - 1]
      if (!item) return { error: 'Message number not found.' }
      return {
         ...item,
         duration: unpin ? null : args[1] || '7d'
      }
   } else if (m.quoted?.key) {
      return {
         key: m.quoted.key,
         name: m.quoted.pushName || conn.getNameV2(m.quoted.sender) || 'Unknown',
         text: m.quoted.text || '',
         duration: unpin ? null : args[0] || '7d'
      }
   }
   return { error: 'Reply to messages or search results first.' }
}
