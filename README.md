# Moon Bot

Unofficial WhatsApp bot with modular plugins, built on top of Baileys and `@spacemoonx/wabot`.

## Documentation

- English: [docs/EN.md](./docs/EN.md)
- Bahasa Indonesia: [docs/ID.md](./docs/ID.md)

## Highlights

- Plugin-first architecture: 260+ command plugins across 18 categories, plus event plugins.
- Built-in moderation: anti-spam, anti-link, anti-delete, anti-call, group guards.
- Flexible storage: local JSON, MongoDB, or PostgreSQL via `DATABASE_URL`.
- Pairing-code login, optional HTTP health server, scheduled owner backup.
- Docker support (`Dockerfile`, `docker-compose.yml`).

## Requirements

- Node.js >= 22.x
- FFmpeg
- ImageMagick
- WebP tools
- Active WhatsApp number
- Alya API key for API-based features

## Quick Start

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

Update `config.json`:

- `owner`: your number, without `+`.
- `pairing.number`: the WhatsApp number used to log in.
- `pairing.state`: `true` to enable pairing mode.
- `pairing.version`: WhatsApp client version array (e.g. `[2, 3000, 1041168064]`). See [wppconnect WhatsApp versions](https://wppconnect.io/whatsapp-versions) for compatible values.

Run the bot:

```bash
npm start
```

## Run Modes

- `npm start`: main bot process, auto-restart handled by `index.js`.
- `npm run server`: bot with HTTP status endpoint from `server.js`.
- `npm run pm2`: start with PM2 (or use `pm2.config.js`).

## Core Structure

- `index.js`: process bootstrap and auto-restart supervisor.
- `main.js`: WhatsApp connection, DB init, periodic jobs, listener setup.
- `handler.js`: command/event routing and permission checks.
- `plugins/`: bot features grouped by categories.
- `lib/system/`: internal helpers, schema, listeners, anti-spam, and models.

## Security

Read [SECURITY.md](./SECURITY.md) before deploying to production.

## Notes

- This project is still actively developed.
- This is an unofficial WhatsApp automation project; use it responsibly and at your own risk.
- If you hit an error, report it with the relevant logs, reproduction steps, and expected vs actual behavior.
- If you find the root cause and have a fix, open a pull request directly without waiting for permission.
- Prefer small, focused fixes and clear commit messages so the issue can be reviewed and merged quickly.
