/**
 * The card catalog in memory, kept in step with the products store by products.ts (admin > Products).
 * Every card that exists (live or hidden) is here, so names and stats keep working; `live` says if it's on sale.
 * The entries below are only the starting set, before the store has loaded.
 */
export const CARDS: Record<string, { name: string; photo: boolean; live: boolean }> = {
  "winter-village": { name: "Winter Village", photo: false, live: true },
  "frosted-window": { name: "Starring You", photo: true, live: true },
  "gilded-tree": { name: "A Golden Christmas", photo: false, live: true },
  "o-holy-night": { name: "O Holy Night", photo: false, live: true },
  "sleigh-over-the-moon": { name: "Christmas Magic", photo: false, live: true },
  "snowy-paws": { name: "Warm Paws, Warm Hearts", photo: true, live: true },
  "midnight-city": { name: "Happy New Year 2027", photo: false, live: true },
  "the-midnight-hour": { name: "The Midnight Hour", photo: false, live: true },
  "together-2027": { name: "Together into 2027", photo: true, live: true },
  "utsav-new-year": { name: "Naya Saal Mubarak", photo: true, live: true },
};
