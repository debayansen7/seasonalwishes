import { z } from "zod";

const clean = (max: number) =>
  z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u001f\u007f]/g, ""));

export const cardIdSchema = z.string().regex(/^[a-z0-9-]{2,40}$/);

export const personalizationSchema = z.object({
  to: clean(24).default(""),
  from: clean(24).default(""),
  message: clean(90).default(""),
  music: z.string().regex(/^[a-z0-9-]{1,20}$/).default("off"),
  hasFace: z.boolean().default(false),
});

export const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  marketingConsent: z.boolean(),
  cardId: cardIdSchema,
});

export const orderSchema = z.object({
  cardId: cardIdSchema,
  currency: z.enum(["INR", "USD"]),
  contact: z.string().trim().min(5).max(254),
  personalization: personalizationSchema.refine(
    (p) => p.to || p.from || p.message || p.hasFace,
    { message: "Add a name, message or photo to personalize." },
  ),
});

export const shareSchema = z.object({ cardId: cardIdSchema });
