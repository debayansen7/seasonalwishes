import { z } from "zod";
import { CARDS } from "./cards.js";

const clean = (max: number) =>
  z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u001f\u007f<>]/g, ""));

export const cardIdSchema = z.string().refine((s) => Object.hasOwn(CARDS, s) && CARDS[s].live, "Unknown card");

export const personalizationSchema = z.object({
  to: clean(24).default(""),
  from: clean(24).default(""),
  message: clean(140).default(""),
});

export const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  marketingConsent: z.boolean(),
  cardId: z.union([cardIdSchema, z.literal("")]).default(""),
  source: z.enum(["download", "after_send", "card_end", "site_button", "order"]).default("download"),
}).refine((b) => b.source !== "download" || b.cardId !== "", { message: "Unknown card", path: ["cardId"] });

/** A data: URL of a JPEG/PNG/WebP, max ~1.5 MB. The browser shrinks photos before upload. */
export const photoSchema = z
  .string()
  .max(2_100_000, "Photo is too big")
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Photo must be a JPEG, PNG or WebP image");

export const orderSchema = z
  .object({
    cardId: cardIdSchema,
    tier: z.enum(["name", "photo"]),
    // Optional only for free name cards (New Year offer); paid orders are refused without it in routes/index.ts.
    email: z.union([z.string().trim().toLowerCase().email("Enter a valid email for your receipt").max(254), z.literal("")]).default(""),
    personalization: personalizationSchema,
    photo: photoSchema.optional(),
  })
  .refine((o) => o.personalization.to || o.personalization.from, { message: "Add the recipient's name or yours." })
  .refine((o) => o.tier === "name" || !!o.photo, { message: "Add a photo, or pick the name-only option." })
  .refine((o) => o.tier === "name" || CARDS[o.cardId]?.photo, { message: "This card has no photo slot." });
