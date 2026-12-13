import type { Order, Signup } from "../types.js";

/**
 * Everything the app needs from an email service.
 * Implement this for Brevo or MailerLite once one is chosen.
 */
export interface EmailProvider {
  readonly name: string;
  /** Add or update a contact. Only add to marketing lists when consent is true. */
  upsertContact(signup: Signup): Promise<void>;
  /** Transactional: the free card copy. Allowed without marketing consent. */
  sendFreeCard(to: string, card: { cardId: string; shareUrl: string; cardUrl: string }): Promise<void>;
  /** Transactional: receipt + link for a paid card. */
  sendOrderReceipt(to: string, order: Order, orderUrl: string): Promise<void>;
}

/** Logs instead of sending. Used until a provider is chosen. */
export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  async upsertContact(s: Signup) {
    console.log(`[email] contact ${s.email} consent=${s.marketingConsent}`);
  }
  async sendFreeCard(to: string, c: { cardId: string; shareUrl: string; cardUrl: string }) {
    console.log(`[email] free card "${c.cardId}" to ${to}: ${c.cardUrl}`);
  }
  async sendOrderReceipt(to: string, o: Order, url: string) {
    console.log(`[email] receipt ${o.id} to ${to}: ${url}`);
  }
}

export function createEmailProvider(kind: string): EmailProvider {
  switch (kind) {
    case "console":
      return new ConsoleEmailProvider();
    default:
      throw new Error(`Email provider "${kind}" is not implemented yet. See apps/api/src/providers/email.ts`);
  }
}

/** Is this a contact we can reach? Email or phone number. */
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
