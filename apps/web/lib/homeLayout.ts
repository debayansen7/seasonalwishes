/** Homepage layout from admin > Homepage (API: routes/homepage.ts). Kept in step with SECTION_IDS there. */
export type SectionId = "hero" | "cards" | "steps" | "pricing" | "photo" | "everyone" | "faq" | "next";
export interface HomeLayout {
  sections: { id: SectionId; on: boolean }[];
  hero: { title: string; sub: string; line: string };
}

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: "Hero with countdown",
  photo: "Photo cards",
  cards: "Cards to send",
  steps: "How it works (3 taps)",
  pricing: "Free or personal (prices)",
  everyone: "Easy for Nani, cool for Gen Z",
  faq: "Questions",
  next: "Coming next festivals",
};

export const DEFAULT_HOME: HomeLayout = {
  sections: (Object.keys(SECTION_LABELS) as SectionId[]).map((id) => ({ id, on: true })),
  hero: {
    title: "Happy New Year",
    sub: "is coming.",
    line: "Beat the midnight rush. Send your loved ones a New Year card that plays on their phone, no app needed. Free on WhatsApp.",
  },
};
