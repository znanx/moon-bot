const OFFICIAL = [
   ['Blue', '🔵', 'Default-Blue@Minimal'],
   ['Blue Tonal', '🩵', 'Default-Blue@Tonal@Minimal'],
   ['Green', '🟢', 'Emerald@Minimal'],
   ['Emerald Tonal', '💚', 'Emerald@Tonal@Minimal'],
   ['Pink', '🩷', 'Pink@Minimal'],
   ['Red', '🔴', 'Red@Minimal'],
   ['Royal Blue', '🔷', 'Royal-Blue@Minimal'],
   ['Purple', '🟣', 'Tyrian-Purple@Minimal'],
   ['WhatsApp Green', '🟩', 'WhatsApp-Green@Minimal']
].map(([label, emoji, color]) => ({ label, emoji, color }))

const GROUPS = [
   ['GREEN & TEAL SHADES', [['WhatsApp Green', '🟩', 'WhatsApp-Green'], ['Charcoal Green', '🌲', 'Charcoal-Green'], ['Emerald', '💚', 'Emerald'], ['Lime', '🍏', 'Lime'], ['Merino Teal', '🦚', 'Merino-Teal']]],
   ['BLUE SHADES', [['Default Blue', '🔵', 'Default-Blue'], ['Sky Blue', '🩵', 'Sky-Blue'], ['Royal Blue', '🔷', 'Royal-Blue'], ['Dark Cerulean', '🌊', 'Dark-Cerulean']]],
   ['PURPLE SHADES', [['Pearl Indigo', '🪻', 'Pearl-Indigo'], ['Tyrian Purple', '🟣', 'Tyrian-Purple'], ['Persian Plum', '🍇', 'Persian-Plum']]],
   ['RED & PINK SHADES', [['Red', '🔴', 'Red'], ['Pink', '🩷', 'Pink']]],
   ['ORANGE & YELLOW SHADES', [['Sunset Orange', '🌅', 'Sunset-Orange'], ['Sunrise Orange', '🌇', 'Sunrise-Orange'], ['Lemon', '🍋', 'Lemon'], ['Warm Yellow', '💛', 'Warm-Yellow']]],
   ['NEUTRAL & EARTH SHADES', [['Default', '⚪', 'Default'], ['Default Mono', '⚫', 'Default-Mono'], ['Dune Mono', '🏜️', 'Dune-Mono'], ['Brown', '🤎', 'Brown'], ['Cream', '🤍', 'Cream']]]
].map(([title, colors]) => ({ title, colors: colors.map(([label, emoji, color]) => ({ label, emoji, color })) }))

const ANIMATIONS = [
   ['Gradient', '🌈', 'gradient'],
   ['Iridescent', '🪩', 'iridescent'],
   ['Aurora', '🌌', 'aurora'],
   ['Lava Lamp', '🫧', 'lavaLamp']
].map(([label, emoji, id]) => ({ label, emoji, id }))

const BASE = GROUPS.flatMap(g => g.colors)
const BUBBLES = [
   ...BASE,
   ...BASE.filter(c => c.color !== 'Default').map(c => ({ ...c, label: `${c.label} Tonal`, color: `${c.color}@Tonal` }))
]

const norm = v => String(v ?? '').trim().toLowerCase().replace(/[\s_-]+/g, ' ')

const find = (input, official = false) => {
   const q = norm(input)
   return (official ? OFFICIAL : BUBBLES).find(c =>
      norm(c.label) === q || norm(c.color) === q || norm(c.color.replace(/@Tonal$/i, ' Tonal')) === q
   )
}

module.exports = {
   help: ['settheme'],
   use: 'text',
   tags: 'admin',
   run: async (m, {
      conn,
      command,
      text,
      usedPrefix
   }) => {
      try {
         const value = String(text || '').trim()
         const q = m.quoted ? m.quoted : m
         const mime = (q.msg || q).mimetype || ''

         // wallpaper mode: `.settheme wallpaper` while replying to a photo, or just reply a photo
         if (/^(wallpaper|wp)$/i.test(value) || (/image\/(jpe?g|png)/.test(mime) && !value)) {
            if (!/image\/(jpe?g|png)/.test(mime)) return conn.reply(m.chat, 'Reply to a photo (jpg/png) or send one.', m)

            await conn.sendReact(m.chat, '🕒', m.key)
            const buffer = await q.download()
            if (!buffer) return conn.reply(m.chat, global.status.wrong, m)

            await conn.setGroupTheme(m.chat, { wallpaper: { type: 'image', image: buffer, dim: 0.5 } })
            return conn.sendReact(m.chat, '✅', m.key)
         }

         if (!value) {
            let txt = `⼷ *Set Group Theme*\n\n`
            txt += `◎ *Official Themes* :\n${OFFICIAL.map(t => `  ${t.emoji} ${t.label} — _${t.color}_`).join('\n')}\n\n`
            txt += `◎ *Animated Wallpapers* :\n${ANIMATIONS.map(a => `  ${a.emoji} ${a.label} — _animation ${a.label}_`).join('\n')}\n\n`
            txt += `◎ *Bubble Colors* :\n${GROUPS.map(g => `  *${g.title}*\n${g.colors.map(c => `    ${c.emoji} ${c.label} — _bubble ${c.label}_${c.color !== 'Default' ? ` / _bubble ${c.label} Tonal_` : ''}`).join('\n')}`).join('\n')}\n\n`
            txt += `◎ *Commands* :\n  _${usedPrefix + command} clear_ — remove the theme\n  _${usedPrefix + command} bubble <color>_ — set a bubble color\n  _${usedPrefix + command} animation <name>_ — animated wallpaper\n  _${usedPrefix + command} wallpaper_ + reply a photo — custom wallpaper`
            return conn.reply(m.chat, txt, m)
         }

         if (/^animation\b/i.test(value)) {
            const name = value.replace(/^animation\s*/i, '')
            const picked = ANIMATIONS.find(a => norm(a.label) === norm(name) || norm(a.id) === norm(name))
            if (!picked) return conn.reply(m.chat, 'Animation not found.', m)
            await conn.setGroupTheme(m.chat, { animatedWallpaper: { animatedWallpaperId: picked.id, dimLevel: 0 } })
            return conn.reply(m.chat, `✅ Animation *${picked.label}* applied.`, m)
         }

         if (/^(clear|reset|remove|off)$/i.test(value)) {
            await conn.setGroupTheme(m.chat, { clear: true })
            return conn.sendReact(m.chat, '✅', m.key)
         }

         const [first, ...rest] = value.split(/\s+/)
         const isBubble = /^bubbles?$/i.test(first)
         const picked = find(isBubble ? rest.join(' ') : value, !isBubble)
         if (!picked) return conn.reply(m.chat, `Color not found. Send *${usedPrefix + command}* to see the list.`, m)

         await conn.setGroupTheme(m.chat, { colorSchemeId: picked.color })
         return conn.reply(m.chat, `✅ Color *${picked.label}* applied.`, m)
      } catch (e) {
         console.error(e)
         conn.reply(m.chat, global.status.error, m)
      }
   },
   error: false,
   group: true,
   admin: true,
   botAdmin: true
}
