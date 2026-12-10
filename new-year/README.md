# BEKIUZ New Year World

Zero-budget, anime-inspired New Year mini-world for creating a personal virtual tree, decorating a festive room, and sharing a tree snapshot with friends.

## Website

Open `index.html` locally or publish the `new-year/` folder with GitHub Pages / Cloudflare Pages.

### Current MVP features

- Anime winter-night visual direction with responsive mobile layout.
- Personal tree studio: editable tree name, four tree colors, ornaments, save and reset.
- Festive room studio: editable room name, four interior themes, local save.
- Friends corner: create a shareable URL containing a snapshot of the current tree and room.
- Telegram entry point: `@nyb26_bot`.
- No account, payment, or external AI API required.

### Storage and sharing limits

- Tree and room saves use the browser's localStorage on the current device.
- Friend sharing encodes a design snapshot in the URL. It is not real-time collaboration, a shared account, or a cloud-synced gallery.
- The site does not currently store visitor profiles or designs on a server.

## Telegram bot backend

Source: `worker/index.js`

Cloudflare Worker: `bekiuz-new-year-bot`

Routes:
- `GET /health`
- `POST /telegram/webhook`

The current Worker source is retained for the Telegram bot integration. The interactive tree and room MVP work independently of the webhook.

## Next development steps

- [x] Replace the old service catalogue landing page with the New Year World experience.
- [x] Add anime-inspired personal tree customization.
- [x] Add festive room theme customization.
- [x] Add local save and shareable tree snapshot.
- [ ] Test on mobile and desktop browsers.
- [ ] Connect Telegram bot commands to open the website and explain the experience.
- [ ] Add a real friends gallery only after choosing and approving a storage design.
- [ ] Verify webhook registration and bot end-to-end behavior.

## Privacy and deployment

No card details or payment processing are used. Local saves stay in the visitor's browser. Shared URLs contain the selected design settings, so users should only share them with people they intend to show their design to. Do not deploy or change production secrets without explicit approval.
