import nodemailer, { type Transporter } from "nodemailer";
import type { Order, Signup } from "../types.js";

/** Everything the app needs from an email service. */
export interface EmailProvider {
  readonly name: string;
  /** Sign-ups are kept in DATA_DIR/signups.json; a mailing-list service can sync them here later. */
  upsertContact(signup: Signup): Promise<void>;
  /** Transactional: the free card link after the download email step. */
  sendFreeCard(to: string, card: { cardId: string; cardName: string; shareUrl: string; cardUrl: string }): Promise<void>;
  /** Transactional: receipt + private link for a paid card. */
  sendOrderReceipt(to: string, order: Order, links: { cardUrl: string; orderUrl: string; cardName: string }): Promise<void>;
  /** Transactional: deliver a paid card to its recipient. Their address is used for nothing else. */
  sendCardToRecipient(to: string, order: Order, links: { cardUrl: string; cardName: string }): Promise<void>;
}

/** Logs instead of sending (local development, or no mail settings). */
export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  async upsertContact(s: Signup) { console.log(`[email] contact ${s.email} consent=${s.marketingConsent}`); }
  async sendFreeCard(to: string, c: { cardId: string; shareUrl: string }) { console.log(`[email] free card "${c.cardId}" to ${to}: ${c.shareUrl}`); }
  async sendOrderReceipt(to: string, o: Order, l: { cardUrl: string }) { console.log(`[email] receipt ${o.id} to ${to}: ${l.cardUrl}`); }
  async sendCardToRecipient(to: string, o: Order, l: { cardUrl: string }) { console.log(`[email] card ${o.id} delivered to recipient ${to}: ${l.cardUrl}`); }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string, button: { href: string; label: string }, footer: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f5ff;font-family:Arial,Helvetica,sans-serif;color:#141a4d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:20px">
<tr><td style="padding:28px 28px 8px;font-size:22px;font-weight:800">Seasonal<span style="color:#3d4ff0">Wishes</span></td></tr>
<tr><td style="padding:8px 28px 0"><h1 style="margin:0 0 10px;font-size:26px;line-height:1.2">${title}</h1>${body}</td></tr>
<tr><td style="padding:22px 28px 28px"><a href="${button.href}" style="display:inline-block;background:#3d4ff0;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">${button.label}</a></td></tr>
</table><p style="max-width:520px;font-size:12px;color:#6b6f99;line-height:1.5;margin:16px auto 0">${footer}</p></td></tr></table></body></html>`;
}

/**
 * SMTP sender. Works with Gmail (smtp.gmail.com:587 + an app password) and with any
 * domain mailbox or service later (Zoho, Hostinger mail, Brevo SMTP): only env vars change.
 */
export class SmtpEmailProvider implements EmailProvider {
  readonly name = "smtp";
  private t: Transporter;
  constructor(private opts: { host: string; port: number; user: string; pass: string; from: string; replyTo?: string }) {
    this.t = nodemailer.createTransport({
      host: opts.host,
      port: opts.port,
      secure: opts.port === 465,
      auth: { user: opts.user, pass: opts.pass },
    });
  }
  private send(to: string, subject: string, html: string, text: string) {
    return this.t.sendMail({ from: this.opts.from, replyTo: this.opts.replyTo, to, subject, html, text });
  }
  async upsertContact() {}
  async sendFreeCard(to: string, c: { cardName: string; shareUrl: string; cardUrl: string }) {
    await this.send(
      to,
      `Your free card: ${c.cardName}`,
      layout(
        "Here's your free card",
        `<p style="margin:0;font-size:16px;line-height:1.5">Thanks for downloading <b>${esc(c.cardName)}</b>. Send this link to anyone and the card opens right in their browser.</p>
         <p style="margin:12px 0 0;font-size:14px;line-height:1.5;color:#6b6f99">Want their name on it? <a href="${c.cardUrl}" style="color:#3d4ff0">Personalise it from ₹99</a>.</p>`,
        { href: c.shareUrl, label: "Open the card" },
        "You got this because you downloaded a card on SeasonalWishes.",
      ),
      `Your free card: ${c.cardName}\n\nOpen or send it: ${c.shareUrl}\nPersonalise it from ₹99: ${c.cardUrl}\n`,
    );
  }
  async sendCardToRecipient(to: string, o: Order, l: { cardUrl: string; cardName: string }) {
    const m = recipientEmail(o, l);
    await this.send(to, m.subject, m.html, m.text);
  }
  async sendOrderReceipt(to: string, o: Order, l: { cardUrl: string; orderUrl: string; cardName: string }) {
    const who = o.personalization.to ? `for ${o.personalization.to}` : "";
    await this.send(
      to,
      `Your card ${who} is ready`.replace(/\s+/g, " "),
      layout(
        `Your card ${esc(who)} is ready`,
        `<p style="margin:0;font-size:16px;line-height:1.5">Thank you! Here is your private link for <b>${esc(l.cardName)}</b>. Send it on WhatsApp and it opens with their name${o.photo ? ", your message and your photo" : " and your message"}.</p>
         <p style="margin:14px 0 0;padding:12px;background:#f4f5ff;border-radius:12px;font-size:14px;word-break:break-all"><a href="${l.cardUrl}" style="color:#3d4ff0">${l.cardUrl}</a></p>
         <p style="margin:14px 0 0;font-size:14px;color:#6b6f99">Paid ₹${(o.amount / 100).toFixed(0)} · Order ${o.id}</p>`,
        { href: l.cardUrl, label: "Open your card" },
        `Keep this email: it's your link. Your order page: <a href="${l.orderUrl}" style="color:#6b6f99">${l.orderUrl}</a>. Something wrong? Reply to this email within 7 days.`,
      ),
      `Your card ${who} is ready.\n\nPrivate link: ${l.cardUrl}\nOrder page: ${l.orderUrl}\nPaid ₹${(o.amount / 100).toFixed(0)}, order ${o.id}\n\nSomething wrong? Reply to this email within 7 days.\n`,
    );
  }
}

export function recipientEmail(o: Order, l: { cardUrl: string; cardName: string }) {
  const from = o.personalization.from || "Someone";
  const to = o.personalization.to;
  return {
    subject: `${from} sent you a card${to ? `, ${to}` : ""}`,
    html: layout(
      `${esc(from)} sent you a card`,
      `<p style="margin:0;font-size:16px;line-height:1.5">${to ? `Hi ${esc(to)}! ` : ""}${esc(from)} made you <b>${esc(l.cardName)}</b>, an interactive card that opens like a little gift. Tap below to open it.</p>`,
      { href: l.cardUrl, label: "Open your card" },
      `${esc(from)} asked SeasonalWishes to deliver this card to you. We use your email only for this card and won't send you anything else.`,
    ),
    text: `${from} sent you a card: ${l.cardName}\n\nOpen it: ${l.cardUrl}\n\nWe use your email only to deliver this card.\n`,
  };
}

export function createEmailProvider(cfg: { kind: string; host: string; port: number; user: string; pass: string; from: string; replyTo?: string }): EmailProvider {
  if (cfg.kind === "smtp") return new SmtpEmailProvider(cfg);
  return new ConsoleEmailProvider();
}
