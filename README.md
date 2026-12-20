# SeasonalWishes

Interactive Christmas and New Year cards. Free to send; **₹99** to add their name and your message, **₹199** with a photo too.
India only (INR), payments through Razorpay.

## Stack

| Part | Tech | Folder |
|---|---|---|
| Website | Next.js 16 (React 19), TypeScript, Tailwind CSS 4 | `apps/web` |
| API | Node.js, Express 5, TypeScript, zod | `apps/api` |
| Cards | 10 self-contained HTML cards, each with its own reveal | `apps/web/public/play` |
| Production server | One Node process: Express serves `/api`, Next.js serves the rest | `server.ts` |

## Run it on your computer

Needs Node.js 20.12 or newer.

```bash
npm install
copy .env.example .env.local     # then fill in what you have (Windows: copy, Mac/Linux: cp)
npm run dev
```

Website http://localhost:3000, API http://localhost:4000/api/health.
With no Razorpay keys, checkout is a fake test checkout (no money moves).

Production on your PC: `npm run build` then `npm start` (one process on port 3000, or `PORT`).

## How it works

- **Free cards**: `/play/<card>.html` is the card itself. Anyone can send that link free. Free cards say "for you".
- **Download image**: asks for an email once per device (`/api/signups`), then downloads `public/play/download/<card>.png` (1080 x 1920).
- **Personalise** (`/make/<card>`): name, message and (₹199, photo cards only) a photo. The real card previews live on the page.
- **Checkout**: the server creates a Razorpay order for the fixed price, the browser opens Razorpay Checkout, the server checks the
  signature and asks Razorpay for the payment's amount and status before marking the order paid. The webhook marks it paid too, in case the browser closes.
- **Private link** `/w/<order>`: shows the card with their name, message and photo. Names can't be added by editing the URL: the card only
  shows personal details it gets from `/api/p/<order>`, which answers for paid orders only.
- **Photos** are saved in `DATA_DIR/photos` and only served for paid orders.
- **Data**: orders and email sign-ups are JSON files in `DATA_DIR` (default `~/seasonalwishes-data` in production). Back this folder up.
- **Emails**: free-card link after the download step, and the receipt with the private link after payment, sent by SMTP (`GMAIL_USER` + `GMAIL_APP_PASSWORD`). Without them, emails are only logged.
- **Analytics**: set `NEXT_PUBLIC_GA_ID`. Site events: `card_share`, `begin_checkout`, `purchase`. Card events: see `public/play/analytics.js`.

## Where to change things

| What | File |
|---|---|
| Prices | `apps/api/src/config.ts` (`TIERS`), fallback labels in `apps/web/lib/settings.ts` |
| Card list, names, which have a photo slot | `apps/web/lib/catalog.ts` and `apps/api/src/cards.ts` |
| Card files, thumbnails, download images | `apps/web/public/play/`, `play/thumbs/`, `play/download/` |
| Contact email, Instagram link | `apps/web/lib/settings.ts` |
| Colours, fonts, seasons | `apps/web/app/globals.css`, `apps/web/app/fonts.ts`, `apps/web/lib/seasons.ts` |

## Deploy (Hostinger Node.js app, or any Node host)

1. Hostinger hPanel > Websites > Add website > Node.js app, connect this GitHub repo and branch.
2. Build command `npm run build`, start command `npm start`, Node 20 or 22.
3. Environment variables: everything in `.env.example`. Use `SITE_URL=https://your-domain`.
4. Razorpay > Webhooks: `https://your-domain/api/payments/webhook`, events `payment.captured` and `order.paid`, same secret as `RAZORPAY_WEBHOOK_SECRET`.
5. Test with `rzp_test_` keys first, then switch to live keys.

## Known gaps

- Gmail sends at most about 500 emails a day. Move to a domain mailbox or an email service (only SMTP_* env vars change) before that.
- No 9:16 video export yet; the download is a still image.
- Legal pages are drafts; get them reviewed.

## Data and backups

- **Live:** MySQL on Hostinger (`u932547346_swishes`). Each table is `sw_<name>` with the whole record in a JSON `data` column. Credentials are in `DATA_DIR/db.json` on the server (outside `public_html`, never in git).
- **Local dev:** with no database configured, records stay in `data/*.json`.
- On first start against an empty table, `DATA_DIR/<name>.json` is imported and renamed to `<name>.json.migrated`.
- **Backups:** every day the app writes all `sw_*` tables to `DATA_DIR/backups/YYYY-MM-DD/` (kept 30 days) and copies every uploaded photo to `DATA_DIR/backups/photos/`.
