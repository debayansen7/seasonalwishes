/** Copy-paste wishes pages (/wishes/<slug>) for people searching for festival messages. */
export interface WishGroup { title: string; items: string[] }
export interface WishPage {
  slug: string;
  occasion: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  groups: WishGroup[];
}

export const WISH_PAGES: WishPage[] = [
  {
    slug: "new-year-wishes-2027",
    occasion: "newyear",
    title: "Happy New Year 2027 wishes and messages to copy",
    description: "50+ Happy New Year 2027 wishes for family, friends and WhatsApp. Copy a message in one tap, or send it on a free animated New Year card.",
    h1: "Happy New Year 2027 wishes",
    intro: "Tap Copy on any message and paste it into WhatsApp, Instagram or a text. Want it to feel special? Send it on a free animated card: they strike a match, tear the calendar or pop balloons to open it.",
    groups: [
      {
        title: "For family",
        items: [
          "Happy New Year 2027! May this year bring our family good health, more time together and many reasons to smile.",
          "Wishing you a year as warm as home and as bright as the first sunrise of 2027. Happy New Year, Ma and Papa!",
          "Thank you for being my strength every single year. Here's to a peaceful, happy and healthy 2027 for all of us.",
          "May 2027 fill our home with laughter, our plates with good food and our hearts with love. Happy New Year!",
          "New year, same family, endless love. Happy New Year 2027 to the people who matter most.",
        ],
      },
      {
        title: "For friends",
        items: [
          "Another year of you putting up with me. Thank you, and Happy New Year 2027!",
          "Here's to new adventures, old jokes and the same crazy friendship. Happy New Year 2027!",
          "May 2027 give you everything you've been working for, and a few surprises you didn't see coming. Cheers!",
          "365 new days, 365 new chances. Make 2027 your best year yet. Happy New Year, my friend!",
          "Leave the stress in 2026. Bring the snacks into 2027. Happy New Year!",
        ],
      },
      {
        title: "Short wishes for WhatsApp Status",
        items: [
          "New year, new energy. Hello 2027! ✨",
          "Cheers to a fresh start. Happy New Year 2027! 🥂",
          "Good vibes only in 2027. 🎆",
          "Thank you 2026. Welcome 2027! 🎉",
          "Dream big, start small, begin now. Happy New Year! 🌟",
        ],
      },
      {
        title: "Hindi and Hinglish wishes",
        items: [
          "Naya saal mubarak ho! 2027 aapke liye khushiyan, sehat aur safalta le kar aaye.",
          "Naye saal mein naye sapne, nayi umeedein aur purane apno ka saath. Happy New Year 2027!",
          "Bhagwan kare 2027 mein aapki har dua qubool ho. Naya saal mubarak!",
          "Is saal ho thodi kam tension, thodi zyada party. Happy New Year 2027! 🎉",
          "Purani yaadein, naye irade. Aapko aur aapke parivaar ko naye saal ki dher saari shubhkamnayein.",
        ],
      },
      {
        title: "For colleagues and clients",
        items: [
          "Wishing you and your team a successful and rewarding 2027. Happy New Year!",
          "Thank you for your support this year. We look forward to working together in 2027. Happy New Year!",
          "May the new year bring new opportunities, fresh ideas and great results. Season's greetings and Happy New Year 2027.",
        ],
      },
    ],
  },
  {
    slug: "christmas-wishes",
    occasion: "christmas",
    title: "Merry Christmas wishes and messages to copy",
    description: "Christmas wishes for family, friends and WhatsApp. Copy a message in one tap, or send it on a free animated Christmas card with snow, lights and a star.",
    h1: "Merry Christmas wishes",
    intro: "Tap Copy on any message and paste it anywhere. Or send it on a free animated card: they shake a snow globe, wipe a frosted window or pull a cord to light the star.",
    groups: [
      {
        title: "For family",
        items: [
          "Merry Christmas! May our home be full of warmth, laughter and plum cake this year.",
          "Wishing my favourite people a Christmas full of love, rest and the best food. Merry Christmas!",
          "The best gift every year is being together. Merry Christmas to my family.",
          "May the peace of Christmas stay in our home all year long. Merry Christmas, Ma and Papa!",
          "Sending hugs, cake and all my love this Christmas. I'm so lucky to have you.",
        ],
      },
      {
        title: "For friends",
        items: [
          "Merry Christmas! Thank you for being the friend who makes every season brighter.",
          "Wishing you a Christmas with more cake than calories count. Merry Christmas!",
          "May your Christmas sparkle and your new year shine. Merry Christmas, my friend!",
          "Here's to fairy lights, late nights and friends like you. Merry Christmas!",
          "Santa asked me who deserves the best gifts. I said you. Merry Christmas!",
        ],
      },
      {
        title: "Short wishes for WhatsApp Status",
        items: [
          "Merry Christmas! 🎄✨",
          "Peace, love and plum cake. Merry Christmas! 🍰",
          "Tis the season to sparkle. ✨",
          "Warm wishes on a winter night. Merry Christmas! ❄️",
          "Joy to all. Merry Christmas and Happy New Year! 🎁",
        ],
      },
      {
        title: "Hindi and Hinglish wishes",
        items: [
          "Christmas ki dher saari shubhkamnayein! Aapka ghar khushiyon aur pyaar se bhara rahe.",
          "Is Christmas Santa aapke liye khushiyan, sehat aur safalta laaye. Merry Christmas!",
          "Bade din ki badhai! Cake khao, khush raho. 🎄",
          "Aapko aur aapke parivaar ko Christmas ki hardik shubhkamnayein.",
        ],
      },
    ],
  },
];

export const getWishPage = (slug: string) => WISH_PAGES.find((p) => p.slug === slug) ?? null;
