module.exports = {
   help: ['sdxl'],
   use: 'prompt',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Func
   }) => {
      try {
         if (!text) throw Func.example(usedPrefix, command, 'masterpiece, best quality, expressive eyes | low quality, blurry')
         conn.sendReact(m.chat, '🕒', m.key)
         let [prompt, negative_prompt] = text.split` | `
         const json = await Api.post('/ai/sdxl', {
            prompt,
            negative_prompt: negative_prompt || '(worst quality, low quality:1.4), blurry, watermark, text',
            model: 'AbsoluteReality_v1.8.1.safetensors',
            lora: 'JapaneseDollLikeness_v15:0.7',
            cfg_scale: '7'
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), `◦  *Prompt* : ${prompt}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
