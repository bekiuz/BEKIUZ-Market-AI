# BEKIUZ New Year Hub — Telegram bot Worker

Telegram webhook backend for customer order requests.

## Endpoints

- `GET /health` — configuration status (does not reveal secrets).
- `POST /telegram/webhook` — Telegram webhook updates.

## Required Worker secrets / variables

Set these in Cloudflare Worker settings, never in Git:

- `TELEGRAM_BOT_TOKEN` — BotFather token (secret).
- `ADMIN_CHAT_ID` — operator's Telegram chat ID (variable).
- `TELEGRAM_WEBHOOK_SECRET` — optional webhook verification secret (secret).

## Setup checklist

1. Create a dedicated bot with Telegram's official BotFather.
2. Add `TELEGRAM_BOT_TOKEN` as a Worker secret.
3. Set `ADMIN_CHAT_ID` as a Worker variable.
4. Optionally set `TELEGRAM_WEBHOOK_SECRET` as a Worker secret.
5. Deploy the Worker.
6. Set Telegram webhook to `https://<worker-host>/telegram/webhook`; if a webhook secret is configured, pass the same value using Telegram's `secret_token` parameter.
7. Open the bot and test `/start`, `/help`, and a sample order.

## Important

- This source is not deployed yet.
- No Telegram token or admin ID is stored in this repository.
- Customer messages are forwarded only when `ADMIN_CHAT_ID` is configured.
- This initial version does not persist orders in a database.
- Do not promise an order is accepted or paid until an operator confirms it.
