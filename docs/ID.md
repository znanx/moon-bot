# Moon Bot Documentation (ID)

Dokumen ini mencakup instalasi, konfigurasi, dan pengembangan plugin untuk Moon Bot.

- Kembali ke root: [README.md](../README.md)
- Dokumentasi Inggris: [EN.md](./EN.md)

## Persyaratan

- Node.js >= 22.x
- FFmpeg
- ImageMagick
- WebP tools
- Nomor WhatsApp aktif
- Alya API key untuk fitur berbasis API

## Rekomendasi Hosting

- VPS/RDP (misalnya DigitalOcean)
- Provider NAT VPS
- Panel hosting Node.js
- Railway/Supabase/MongoDB Atlas untuk database cloud
- Docker (`Dockerfile` dan `docker-compose.yml` tersedia)
- Replit (`replit.nix`) dan Heroku (`Procfile`)

## Instalasi Cepat

```bash
git clone https://github.com/znanx/moon-bot.git
cd moon-bot
npm install --ignore-scripts
```

Buat `.env` di root proyek:

```env
API_ENDPOINT='https://api.alyachan.dev/api'
API_KEY='your_api_key'
DATABASE_URL=''
TZ='Asia/Jakarta'
```

Catatan:

- Biarkan `DATABASE_URL` kosong untuk memakai penyimpanan lokal.
- Isi `DATABASE_URL` untuk memakai MongoDB/PostgreSQL.
- Jangan pernah commit `.env`; file itu berisi API key.

## Konfigurasi

### 1) `config.json`

Konfigurasi runtime utama: owner, pairing, limit, timeout, anti-spam, dan perilaku bot.

Contoh:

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

Field penting:

- `owner`: nomor owner tanpa `+`.
- `database`: nama file database lokal.
- `limit`: limit harian per user.
- `max_upload` / `max_upload_free`: batas ukuran upload (MB) untuk premium dan free.
- `ram_limit`: penjaga memori; samakan dengan RAM hosting.
- `blocks`: kode negara yang diblokir menghubungi bot.
- `evaluate_chars`: prefix khusus untuk perintah eval owner.
- `pairing.state`: aktifkan/matikan mode pairing.
- `pairing.number`: nomor WhatsApp untuk login.
- `pairing.version`: array versi client WhatsApp (misalnya `[2, 3000, 1041168064]`). Lihat [wppconnect WhatsApp versions](https://wppconnect.io/whatsapp-versions) untuk nilai yang kompatibel.
- `spam.*`: konfigurasi anti-spam (ambang, jendela waktu, durasi ban, max ban, cooldown).

### 2) `lib/system/config.js`

Mendefinisikan header/footer global, pesan status, dan inisialisasi helper API:

```js
global.creator = '@naando.io - moon.bot'
global.Api = AlyaApi(process.env.API_ENDPOINT, process.env.API_KEY)
global.header = `moon-bot v${require('package.json').version}`
```

Plugin memanggil API dengan `Api.get(path, params)` / `Api.post(path, params)`; path relatif terhadap `API_ENDPOINT` (misalnya `/ai/gemini`).

## Menjalankan Bot

### Mode default

```bash
npm start
```

### Mode server (health endpoint)

```bash
npm run server
```

### Mode PM2

```bash
npm run pm2
```

Atau:

```bash
pm2 start pm2.config.js
pm2 logs moon-bot
```

### Docker

```bash
docker compose up -d
docker compose logs -f
```

## Alur Runtime

- `index.js`: bootstrap proses dan supervisor auto-restart.
- `main.js`: koneksi WhatsApp, boot database, autosave, backup terjadwal, listeners.
- `handler.js`: validasi command/event, cek izin, anti-spam, eksekusi plugin.

## Patch Postinstall Baileys

Sejak Baileys 7.2.x, bot menjalankan patch `postinstall` saat `npm install` biasa, yang menambahkan unwrap `groupStatusMessage` dan `groupStatusMessageV2` ke `getEncMediaType` di `node_modules/@whiskeysockets/baileys/lib/Socket/messages-send.js`. Ini diperlukan untuk pesan status grup terenkripsi. Kalau install dengan `--ignore-scripts`, jalankan `npm install` biasa sekali setelahnya agar patch diterapkan.

## Struktur Plugin

Moon Bot mendukung dua tipe plugin: command dan event. Semua routing dan izin ada di script bot (`handler.js`); plugin hanya mendeklarasikan metadata dan handler `run`.

### Contoh plugin command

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

Plugin multi-handler mengekspor array dari objek di atas.

### Contoh plugin event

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

## Metadata Plugin

- `help`: daftar command.
- `aliases`: alias command.
- `tags`: kategori (`miscs`, `tools`, `downloader`, dll.).
- `use`: hint pemakaian singkat, maksimal 1-3 kata (misalnya `query`, `link`, `photo + prompt`).
- `owner`, `premium`, `group`, `admin`, `botAdmin`, `private`, `register`: penjaga akses.
- `limit`: limit pemakaian user per command.
- `error`: jika `true`, command dinonaktifkan.

## Handler Context

### Context command

```js
plugin.run(m, {
  ctx, conn, store, body, usedPrefix: prefix, plugins, commands, args, command, text,
  prefixes, core, isCommand, database, env, groupSet, chats, users, setting,
  isOwner, isPrem, groupMetadata, participants, isAdmin, isBotAdmin, Func, Scraper
})
```

### Context event

```js
event.run(m, {
  ctx, conn, store, body, plugins, prefixes, core, isCommand, database, env,
  groupSet, chats, users, setting, isOwner, isPrem, groupMetadata, participants,
  isAdmin, isBotAdmin, Func, Scraper
})
```

## Mengirim Pesan

Snippet di bawah mengikuti pola asli yang dipakai plugin bawaan.

### 1) Quick reply + reaction

```js
await conn.sendReact(m.chat, '🕒', m.key)
await conn.reply(m.chat, 'Processing...', m)
```

### 2) Reply terformat

```js
await conn.reply(m.chat,
  `◦  *Name* : ${target.name}\n` +
  `◦  *Limit* : ${Func.formatNumber(target.limit)}`, m)
```

### 3) Pesan kaya dengan thumbnail

```js
await conn.sendMessageModify(m.chat, caption, m, {
  largeThumb: true,
  thumbnail: pic, // URL atau buffer
  url: setting.link // opsional
})
```

### 4) Kirim file media atau dokumen

```js
await conn.sendFile(m.chat, json.data.url, json.data.filename, '', m, {
  document: true,
  APIC: await Func.fetchBuffer(json.thumbnail) // cover art audio/dokumen
})
```

### 5) Kirim sticker dengan metadata pack

```js
const media = await q.download()
await conn.sendSticker(m.chat, media, m, {
  packname: setting.sk_pack,
  author: setting.sk_author
})
```

### 6) Kirim kartu kontak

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

### 7) Snippet terstruktur (tabel/kode/file)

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

Catatan: balasan ke user mengikuti konvensi minimalis, baris bullet `◦  *Label* : value` tanpa blok judul atau footer.

## Tips Produksi

- Pakai PM2 untuk supervisi proses.
- Pakai `DATABASE_URL` untuk database eksternal yang persisten.
- Aktifkan `setting.autobackup` untuk backup terjadwal ke owner.
- Samakan memori dengan `ram_limit` agar tidak sering restart.
- CI menjalankan `node --check` ke semua file JS saat push; pastikan file valid secara sintaks.

## Komunitas

- Grup WhatsApp: <https://chat.whatsapp.com/GfBgnkz1lAs7NUk7lnzCDk>
- Issues: <https://github.com/znanx/moon-bot/issues>
