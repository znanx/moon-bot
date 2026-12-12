# Moon Bot Documentation (EN)

This document covers setup, configuration, and plugin development for Moon Bot.

- Back to root: [README.md](../README.md)
- Indonesian docs: [ID.md](./ID.md)

## Requirements

- Node.js >= 22.x
- FFmpeg
- ImageMagick
- WebP tools
- Active WhatsApp number
- Alya API key for API-based features

## Recommended Hosting

- VPS/RDP (for example DigitalOcean)
- NAT VPS providers
- Node.js hosting panels
- Railway/Supabase/MongoDB Atlas for cloud database
- Docker (`Dockerfile` and `docker-compose.yml` are included)
- Replit (`replit.nix`) and Heroku (`Procfile`)

## Quick Installation

```bash
git clone https://github.com/znanx/moon-bot.git
cd moon-bot
npm install --ignore-scripts
```

Create `.env` in the project root:

```env
API_ENDPOINT='https://api.alyachan.dev/api'
API_KEY='your_api_key'
DATABASE_URL=''
TZ='Asia/Jakarta'
```

Notes:

- Leave `DATABASE_URL` empty to use local storage.
- Set `DATABASE_URL` to use MongoDB/PostgreSQL.
- Never commit `.env`; it contains your API key.

## Configuration

### 1) `config.json`

Main runtime config for owner, pairing, limits, timeout, anti-spam, and behavior toggles.

Example:

```json
{
  "owner": "6283191036249",
  "owner_name": "Contact Support",
  "database": "data",
  "limit": 10,
  "ram_limit": "1GB",
  "timeout": 1800000,
  "spam": {
    "mode": "command",
    "limit": 4,
    "time_window": 5,
    "time_ban": 1800,
    "max_ban": 3,
    "cooldown": 5
  },
  "pairing": {
    "state": true,
    "number": 6283175395970,
    "code": "MOONXBOT"
  }
}
```

Important fields:

- `owner`: bot owner number without `+`.
- `database`: local database filename.
- `limit`: daily command limit per user.
- `max_upload` / `max_upload_free`: upload size caps (MB) for premium and free users.
- `ram_limit`: memory guard; keep it aligned with your hosting RAM.
- `blocks`: country codes blocked from contacting the bot.
- `evaluate_chars`: prefixes reserved for owner eval commands.
- `pairing.state`: enable/disable pairing mode.
- `pairing.number`: WhatsApp number used for login.
- `pairing.version`: WhatsApp client version array (e.g. `[2, 3000, 1041168064]`). See [wppconnect WhatsApp versions](https://wppconnect.io/whatsapp-versions) for compatible values.
- `spam.*`: anti-spam configuration (threshold, time window, ban duration, max bans, cooldown).

### 2) `lib/system/config.js`

Defines global header/footer, status messages, and API helper initialization:

```js
global.creator = '@naando.io - moon.bot'
global.Api = AlyaApi(process.env.API_ENDPOINT, process.env.API_KEY)
global.header = `moon-bot v${require('package.json').version}`
```

Plugins call the API with `Api.get(path, params)` / `Api.post(path, params)`; paths are relative to `API_ENDPOINT` (for example `/ai/gemini`).

## Running the Bot

### Default mode

```bash
npm start
```

### Server mode (health endpoint)

```bash
npm run server
```

### PM2 mode

```bash
npm run pm2
```

Or:

```bash
pm2 start pm2.config.js
pm2 logs moon-bot
```

### Docker

```bash
docker compose up -d
docker compose logs -f
```

## Runtime Flow

- `index.js`: process bootstrap and auto-restart supervisor.
- `main.js`: WhatsApp connection, database boot, autosave, scheduled backup, listeners.
- `handler.js`: command/event validation, permission checks, anti-spam, plugin execution.

## Baileys Postinstall Patch

Since Baileys 7.2.x, the bot applies a `postinstall` patch on plain `npm install` that adds the `groupStatusMessage` and `groupStatusMessageV2` unwraps to `getEncMediaType` in `node_modules/@whiskeysockets/baileys/lib/Socket/messages-send.js`. This is required for encrypted group-status messages. If you install with `--ignore-scripts`, run a plain `npm install` once afterwards so the patch is applied.

## Plugin Structure

Moon Bot supports two plugin types: command and event. All routing and permissions live in the bot script (`handler.js`); a plugin only declares metadata and a `run` handler.

### Command plugin example

```js
module.exports = {
  help: ['feature'],
  aliases: ['fitur'],
  tags: 'miscs',
  use: 'query',
  run: async (m, { conn, plugins, Func }) => {
    conn.reply(
      m.chat,
      Func.texted('bold', `Total features available : [ ${Func.formatNumber(plugins.size)} ]`),
      m
    )
  },
  error: false
}
```

Multi-handler plugins export an array of the objects above.

### Event plugin example

```js
module.exports = {
  run: async (m, { conn, body, isAdmin, isBotAdmin, groupSet }) => {
    if (groupSet.antilink && !isAdmin && isBotAdmin && body?.match(/chat.whatsapp.com|wa.me/gi)) {
      await conn.sendMessage(m.chat, {
        delete: {
          remoteJid: m.chat,
          fromMe: false,
          id: m.key.id,
          participant: m.sender
        }
      })
      await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
    }
  },
  group: true,
  botAdmin: true,
  error: false
}
```

## Common Plugin Metadata

- `help`: command list.
- `aliases`: command aliases.
- `tags`: category (`miscs`, `tools`, `downloader`, etc.).
- `use`: short usage hint, 1-3 words max (e.g. `query`, `link`, `photo + prompt`).
- `owner`, `premium`, `group`, `admin`, `botAdmin`, `private`, `register`: access guards.
- `limit`: user limit usage per command.
- `error`: if `true`, command is disabled.

## Handler Context

### Command context

```js
plugin.run(m, {
  ctx, conn, store, body, usedPrefix: prefix, plugins, commands, args, command, text,
  prefixes, core, isCommand, database, env, groupSet, chats, users, setting,
  isOwner, isPrem, groupMetadata, participants, isAdmin, isBotAdmin, Func, Scraper
})
```

### Event context

```js
event.run(m, {
  ctx, conn, store, body, plugins, prefixes, core, isCommand, database, env,
  groupSet, chats, users, setting, isOwner, isPrem, groupMetadata, participants,
  isAdmin, isBotAdmin, Func, Scraper
})
```

## Sending Messages

The snippets below follow real patterns used in built-in plugins.

### 1) Quick reply + reaction

```js
await conn.sendReact(m.chat, '🕒', m.key)
await conn.reply(m.chat, 'Processing...', m)
```

### 2) Formatted reply

```js
await conn.reply(m.chat,
  `◦  *Name* : ${target.name}\n` +
  `◦  *Limit* : ${Func.formatNumber(target.limit)}`, m)
```

### 3) Rich message with thumbnail

```js
await conn.sendMessageModify(m.chat, caption, m, {
  largeThumb: true,
  thumbnail: pic, // URL or buffer
  url: setting.link // optional
})
```

### 4) Send media file or document

```js
await conn.sendFile(m.chat, json.data.url, json.data.filename, '', m, {
  document: true,
  APIC: await Func.fetchBuffer(json.thumbnail) // audio/document cover art
})
```

### 5) Send sticker with pack metadata

```js
const media = await q.download()
await conn.sendSticker(m.chat, media, m, {
  packname: setting.sk_pack,
  author: setting.sk_author
})
```

### 6) Send contact card

```js
await conn.sendContact(
  m.chat,
  [{ name: 'Contact Support', number: env.owner, about: 'Owner & Creator' }],
  m,
  {
    org: 'Moon Support',
    website: 'https://api.alyachan.dev',
    email: 'contact@moonx.my.id'
  }
)
```

### 7) Structured snippet (table/code/file)

```js
await conn.metaSnippet(m.chat, {
  text: 'Product List',
  table: {
    headers: ['Product', 'Price', 'Stock'],
    rows: [
      ['VPS 1GB', '15000', '12'],
      ['VPS 2GB', '25000', '7']
    ]
  }
}, m)

await conn.metaSnippet(m.chat, {
  text: 'Example Code JavaScript:',
  code: "const hello = 'world'\nconsole.log(hello)"
}, m)
```

Note: user-facing replies follow a minimalist convention, bullet lines `◦  *Label* : value` without a title block or footer.

## Production Tips

- Use PM2 for process supervision.
- Use `DATABASE_URL` for external persistent database.
- Enable `setting.autobackup` for scheduled owner backups.
- Keep memory aligned with `ram_limit` to avoid frequent restarts.
- CI runs `node --check` on every JS file on push; keep files syntactically valid.

## Community

- WhatsApp group: <https://chat.whatsapp.com/GfBgnkz1lAs7NUk7lnzCDk>
- Issues: <https://github.com/znanx/moon-bot/issues>
