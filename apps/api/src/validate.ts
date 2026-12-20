import { z } from "zod";
import { CARDS, NEW_SEND_FLOW } from "./cards.js";

const clean = (max: number) =>
  z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u001f\u007f<>]/g, ""));

export const cardIdSchema = z.string().refine((s) => Object.hasOwn(CARDS, s), "Unknown card");

export const personalizationSchema = z.object({
  to: clean(24).default(""),
  from: clean(24).default(""),
  message: clean(140).default(""),
});

export const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  marketingConsent: z.boolean(),
  cardId: cardIdSchema,
});

/** A data: URL of a JPEG/PNG/WebP, max ~1.5 MB. The browser shrinks photos before upload. */
export const photoSchema = z
  .string()
  .max(2_100_000, "Photo is too big")
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Photo must be a JPEG, PNG or WebP image");

export const orderSchema = z
  .object({
    cardId: cardIdSchema,
    tier: z.enum(["name", "photo"]),
    email: z.string().trim().toLowerCase().email("Enter a valid email for your receipt").max(254),
    recipientEmail: z.string().trim().toLowerCase().email("Enter a valid email for the person you're sending it to").max(254).optional(),
    personalization: personalizationSchema,
    photo: photoSchema.optional(),
  })
  .refine((o) => o.personalization.to || o.personalization.from, { message: "Add the recipient's name or yours." })
  .refine((o) => !NEW_SEND_FLOW.has(o.cardId) || !!o.personalization.to, { message: "Add their name." })
  .refine((o) => !NEW_SEND_FLOW.has(o.cardId) || !!o.recipientEmail, { message: "Add their email so we can deliver the card." })
  .refine((o) => o.tier === "name" || !!o.photo, { message: "Add a photo, or pick the ₹99 option." })
  .refine((o) => o.tier === "name" || CARDS[o.cardId]?.photo, { message: "This card has no photo slot." });

/** Indian mobile: 10 digits starting 6-9, with optional +91 / 91 / 0 in front. Returns +91XXXXXXXXXX. */
export const indianMobile = z
  .string()
  .transform((s) => s.replace(/[\s()-]/g, ""))
  .refine((s) => /^(\+?91|0)?[6-9]\d{9}$/.test(s), "Enter a 10-digit Indian mobile number")
  .transform((s) => "+91" + s.slice(-10));

export const freeSendSchema = z.object({
  cardId: cardIdSchema,
  fromName: clean(24).refine((s) => s.length > 0, "Add your name"),
  phone: indianMobile,
  optIn: z.boolean(),
});
