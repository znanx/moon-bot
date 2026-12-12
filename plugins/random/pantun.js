module.exports = {
   help: ['pantun'],
   tags: 'random',
   run: async (m, {
      Func
   }) => {
      try {
         const json = await Api.get('/random/pantun')
         if (!json.status) throw Func.jsonFormat(json)
         const d = json.data
         m.reply(`"${d.text.trim()}"\n\n◦  *Theme* : ${d.theme || '-'}\n◦  *Type* : ${d.type || '-'}\n◦  *Source* : ${d.source || '-'}`)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
