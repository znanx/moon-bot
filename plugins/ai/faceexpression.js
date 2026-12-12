module.exports = {
   help: ['faceexpression'],
   use: 'photo + expression',
   tags: 'ai',
   run: async (m, {
      conn,
      usedPrefix,
      command,
      text,
      Scraper,
      Func
   }) => {
      try {
         const presets = {
            smile: {
               smile: 24
            },
            wink: {
               wink: 24
            },
            blink: {
               blink: 24
            },
            surprised: {
               aaa: 24
            },
            woo: {
               woo: 24
            },
            eyebrow: {
               eyebrow: 24
            }
         }
         let setting
         if (text && text.trim().startsWith('{')) {
            try {
               setting = JSON.parse(text)
            } catch {
               throw Func.texted('bold', `🚩 Invalid JSON setting.`)
            }
         } else {
            let key = (text || 'smile').trim().toLowerCase()
            if (!presets[key]) throw Func.texted('bold', `🚩 Unknown expression. Available: ${Object.keys(presets).join(', ')}.`)
            setting = presets[key]
         }
         let q = m.quoted ? m.quoted : m
         let mime = (q.msg || q).mimetype || ''
         if (!mime) throw Func.texted('bold', `🚩 Reply photo.`)
         if (!/image\/(jpe?g|png)/.test(mime)) throw Func.texted('bold', `🚩 Only for photo.`)
         conn.sendReact(m.chat, '🕒', m.key)
         const cdn = await Scraper.uploader(await q.download())
         if (!cdn.status) throw Func.jsonFormat(cdn)
         const json = await Api.post('/ai/face/expression', {
            image_url: cdn.data.url,
            setting: JSON.stringify(setting)
         })
         if (!json.status) throw Func.jsonFormat(json)
         conn.sendFile(m.chat, json.data.url, Func.filename('jpg'), `◦  *Expression* : ${text || 'smile'}`, m)
      } catch (e) {
         throw Func.jsonFormat(e)
      }
   },
   limit: true,
   error: false
}
