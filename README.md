# SeasonalWishes

Website for free animated Christmas and New Year cards, with paid personalization (names, message, face photo).
Beta. Payments are **mock** and emails are **logged to the console** until real providers are chosen.

Design docs: `../WEBSITE-DESIGN.md` and `../WIREFRAMES.png` (in the `01 Website` folder).

## Stack

| Part | Tech | Folder |
|---|---|---|
| Website | Next.js 16 (React 19, App Router), TypeScript, Tailwind CSS 4 | `apps/web` |
| API | Node.js, Express 5, TypeScript, zod | `apps/api` |

The browser only talks to `/api/...` on the website; Next.js forwards those calls to the Express server (`apps/web/next.config.ts`).

## Run it on your computer

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

- Website: http://localhost:3000
- API: http://localhost:4000/api/health

Production build: `npm run build` then `npm start`.

## What works now

- Home, Free cards (filters by occasion and style), card pages, Personalize, Checkout, Your card, shared card link (`/c/<id>`), FAQ, Privacy, Terms, Refunds, Contact.
- 8 placeholder animated cards drawn on canvas, with tap-to-open envelope and tap sparkles.
- Exports: PNG **1080 × 1350** (Instagram post) and **9:16 video 1080 × 1920**, 6 seconds, MP4 where the browser supports it, otherwise WebM (Reels, Stories, WhatsApp Status).
- Free cards: watermark. WhatsApp link and copy link are free; image and video downloads ask for an email once per device, with an unticked marketing-consent box.
- Personalize: To, From, message (with ready-made English and Hinglish chips), face photo with drag and pinch crop. The photo never leaves the browser.
- Checkout: mock provider, including a "simulate failed payment" button in test mode.

## Where to change things

| What | File |
|---|---|
| Prices | `apps/api/src/config.ts` (`PRICES`) |
| Email gate: downloads only, or everything | `apps/web/lib/settings.ts` (`emailGate`) |
| Contact email, Instagram link | `apps/web/lib/settings.ts` |
| Colours and fonts (v2: Paper and ink theme; v1 branch has Winter night) | `apps/web/app/globals.css`, `apps/web/app/fonts.ts` |
| Add or replace cards | `apps/web/lib/cards/catalog.ts` (one entry per card) |
| Page copy | `apps/web/app/(site)/...` |

## Plugging in real services (not done yet: decisions pending)

All three are behind interfaces, so the pages don't change.

1. **Payments** (Razorpay for India; international provider undecided)
   - Server: implement `PaymentProvider` in `apps/api/src/providers/payment.ts` (create order, verify signature) and the `/api/payments/webhook` route.
   - Browser: add a branch in `apps/web/lib/payments.ts` that opens the provider's checkout.
   - Set `PAYMENT_PROVIDER=razorpay` and the keys in `apps/api/.env`.
2. **Email** (Brevo or MailerLite recommended): implement `EmailProvider` in `apps/api/src/providers/email.ts`, set `EMAIL_PROVIDER`.
3. **Photo storage** (only if share links should show the face): implement `PhotoStorage` in `apps/api/src/providers/photos.ts`.

Data is saved as JSON files in `apps/api/data/` for beta. Replace `JsonStore` with a real database before launch.

## Known gaps

- Card designs are placeholders (marked `placeholder: true`).
- No music yet (needs licensed audio files).
- Video export records in real time (6 s) and is less reliable on iPhone Safari; the image always works.
- The paywall is client-side: the watermark could be removed by a technical user. Fine for beta at this price.
- Legal pages are drafts; get them reviewed before taking real payments.
