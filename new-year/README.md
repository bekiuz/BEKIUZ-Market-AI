# BEKIUZ New Year Hub

Zero-budget MVP for New Year greeting generation, creative services, and order intake.

## Website

Open `index.html` locally or publish the `new-year/` folder with GitHub Pages / Cloudflare Pages.

- `index.html` — responsive landing page, template greeting generator, service catalogue, order request form.
- Greeting generation currently uses local templates; no external AI API is called.
- The order form opens Telegram share UI until a dedicated bot username is configured in the page's `TELEGRAM_BOT_USERNAME` constant.

## Telegram bot backend

Source: `worker/index.js`

Planned Cloudflare Worker name: `bekiuz-new-year-bot`

Routes:
- `GET /health`
- `POST /telegram/webhook`

Required settings:
- Secret `TELEGRAM_BOT_TOKEN`
- Variable `ADMIN_CHAT_ID`
- Optional secret `TELEGRAM_WEBHOOK_SECRET`

See [worker setup guide](worker/README.md).

## Current status

- [x] Website MVP committed.
- [x] Template greeting generator (Uzbek, Russian, English).
- [x] Service catalogue and indicative prices.
- [x] Telegram share fallback with honest status message.
- [x] Telegram webhook Worker source committed.
- [ ] Create dedicated bot via BotFather.
- [ ] Configure Worker secrets and variables.
- [ ] Deploy Worker and set Telegram webhook.
- [ ] Connect the bot username to the website.
- [ ] End-to-end order test.
- [ ] Add persistent order storage only after explicit approval.

## Privacy and payments

The current version does not collect card details or process payments. Do not send customer details to an operator without the customer's explicit Telegram message. Publish a clear privacy notice before collecting or forwarding personal data.
