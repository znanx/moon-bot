module.exports = {
   help: ['checkerip'],
   aliases: ['ipcheck', 'ipinfo'],
   use: 'ip',
   tags: 'tools',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, '44.203.213.72')
         conn.sendReact(m.chat, '🕒', m.key)
         const json = await Api.get('/tools/checker/ip', {
            ip: text.trim()
         })
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data || {}
         let txt = ``
         txt += `◦  *IP* : ${d.ip || text.trim()}\n`
         txt += `◦  *Country* : ${d.country_emoji || ''} ${d.country_name || '-'}\n`
         txt += `◦  *City* : ${d.city || '-'}\n`
         txt += `◦  *State* : ${d.state_prov || '-'}\n`
         txt += `◦  *ISP* : ${d.isp || '-'}\n`
         txt += `◦  *Organization* : ${d.organization || '-'}\n`
         txt += `◦  *Languages* : ${d.languages || '-'}\n`
         txt += `◦  *Timezone* : ${d.time_zone?.name || '-'}\n`
         conn.reply(m.chat, txt, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true
}
