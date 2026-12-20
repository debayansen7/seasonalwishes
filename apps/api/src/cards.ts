/** The live card catalog (files in apps/web/public/play). photo = the card has a photo slot. */
/** Cards on the new send flow (preview): free sends carry the sender's name; paid needs their name + both emails. */
export const NEW_SEND_FLOW = new Set(["winter-village"]);

export const CARDS: Record<string, { name: string; photo: boolean }> = {
  "winter-village": { name: "Winter Village", photo: false },
  "frosted-window": { name: "Starring You", photo: true },
  "gilded-tree": { name: "A Golden Christmas", photo: false },
  "o-holy-night": { name: "O Holy Night", photo: false },
  "sleigh-over-the-moon": { name: "Christmas Magic", photo: false },
  "snowy-paws": { name: "Warm Paws, Warm Hearts", photo: true },
  "midnight-city": { name: "Happy New Year 2027", photo: false },
  "the-midnight-hour": { name: "The Midnight Hour", photo: false },
  "together-2027": { name: "Together into 2027", photo: true },
  "utsav-new-year": { name: "Naya Saal Mubarak", photo: true },
};
