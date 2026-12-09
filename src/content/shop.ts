// PLACEHOLDER CONTENT: replace with the client's real details
// The five books' titles and covers are real. Their descriptions, years, page counts and prices
// are placeholders until the client sends the back-cover text; the courses, the series and every
// buy link are invented for the demo.
import type { BuyOption, ImageAsset, ItemFormat, ShopContent, ShopItem } from "./types";

export const shopContent: ShopContent = {
  title: "Books and resources",
  description: "Books, courses and teaching series from Rev. Stella to help you grow in faith, prayer and purpose.",
  coverAuthor: "Rev. Stella",
  featured: { slug: "raising-a-balanced-child", label: "New release" },
  sections: {
    books: {
      label: "Books",
      heading: [{ text: "The " }, { text: "Library", accent: true }],
      count: { one: "title", other: "titles" },
    },
    resources: {
      heading: [{ text: "Grow in the " }, { text: "Word", accent: true }],
      courses: "Courses",
      series: "Teaching series",
    },
  },
  kinds: {
    book: { label: "Book", noun: "book", contents: "Chapters", verb: "order" },
    course: { label: "Course", noun: "course", contents: "Lessons", verb: "sign up for" },
    series: { label: "Series", noun: "series", contents: "Messages", verb: "order" },
  },
  ui: {
    buy: "Buy",
    details: "Details",
    from: "from",
    back: "All books & resources",
    format: "Format",
    sheetTitle: "Where to buy",
    close: "Close",
    orderSubject: "Order",
    jumpNav: "Shop sections",
    aboutLead: "About the",
    excerptLead: "From the",
    related: [{ text: "More from Rev. " }, { text: "Stella", accent: true }],
  },
  closing: {
    heading: [{ text: "Ordering for a church or " }, { text: "group", accent: true }, { text: "?" }],
    text: "For bulk orders, bookshops and conference book tables, write to the ministry and we'll help you place your order.",
    cta: "Email the ministry",
    subject: "Bulk order",
  },
  notice: "Ordering is being set up. These links are placeholders.",
};

const ORDER_ON_WHATSAPP: BuyOption = { kind: "whatsapp", label: "Order on WhatsApp", detail: "Chat with the ministry to order" };
const ORDER_BY_EMAIL: BuyOption = {
  kind: "email",
  label: "Order by email",
  detail: "We'll reply with payment and delivery details",
};
const AMAZON: BuyOption = { kind: "store", label: "Buy on Amazon", href: "#" };
const SELAR: BuyOption = { kind: "store", label: "Buy on Selar", detail: "Pay by card and download straight away", href: "#" };

const PRINT = [ORDER_ON_WHATSAPP, ORDER_BY_EMAIL, AMAZON];
const DIGITAL = [SELAR, AMAZON, ORDER_BY_EMAIL];

const paperback = (ngn: number, usd: number): ItemFormat => ({
  id: "paperback",
  label: "Paperback",
  price: { ngn, usd },
  note: "Ships in 3–5 days",
  buy: PRINT,
});
const ebook = (ngn: number, usd: number): ItemFormat => ({
  id: "ebook",
  label: "Ebook",
  price: { ngn, usd },
  note: "Instant download: PDF and EPUB",
  buy: DIGITAL,
});
/** The flat front cover, cut from the book's mockup (`/images/rev/books/<slug>.png`). */
const bookCover = (slug: string, title: string): ImageAsset => ({
  src: `/images/rev/books/covers/${slug}.jpg`,
  alt: `Front cover of ${title} by Stella Ajetomobi`,
});
const bookDetails = (pages: number, year: number) => [
  { label: "Pages", value: String(pages) },
  { label: "Published", value: String(year) },
  { label: "Language", value: "English" },
];

export const shopItems: ShopItem[] = [
  {
    slug: "raising-a-balanced-child",
    kind: "book",
    title: "Raising a Balanced Child",
    heading: [{ text: "Raising a " }, { text: "Balanced", accent: true }, { text: " Child" }],
    blurb: "Faith-filled parenting in the 21st century.",
    year: 2025,
    cover: "paper",
    image: bookCover("raising-a-balanced-child", "Raising a Balanced Child in the 21st Century"),
    formats: [paperback(7500, 14.99), ebook(4000, 7.99)],
    description: [
      "Children today grow up with pressures and influences earlier generations never knew. Raising a Balanced Child in the 21st Century is written for parents who want to bring up children who are grounded in faith and whole in every part of life.",
      "Rev. Stella offers biblical wisdom and practical guidance for raising children who grow in faith, in character and in their relationships with others.",
    ],
    details: bookDetails(184, 2025),
  },
  {
    slug: "the-prepared-bride",
    kind: "book",
    title: "The Prepared Bride",
    heading: [{ text: "The Prepared " }, { text: "Bride", accent: true }],
    blurb: "Making ready for the season God is bringing you into.",
    year: 2019,
    cover: "graphite",
    image: bookCover("the-prepared-bride", "The Prepared Bride"),
    formats: [paperback(6500, 12.99), ebook(3500, 6.99)],
    description: [
      "Every bride makes herself ready before the wedding day. In The Prepared Bride, Rev. Stella speaks to the heart about preparation: in character, in faith and in purpose.",
      "A book to read slowly, alone or with others, and to come back to in every season of waiting and making ready.",
    ],
    details: bookDetails(160, 2019),
  },
  {
    slug: "solitude",
    kind: "book",
    title: "Solitude",
    heading: [{ text: "Solitude", accent: true }],
    blurb: "Alone with God, in the quiet place.",
    year: 2016,
    cover: "graphite",
    image: bookCover("solitude", "Solitude: alone with God"),
    formats: [paperback(6000, 11.99), ebook(3500, 6.99)],
    description: [
      "In a world that is always talking, Solitude is an invitation to come away and be alone with God.",
      "Rev. Stella shows how time set apart with the Lord becomes the place where His voice is heard, strength is renewed and direction becomes clear. A book for anyone who longs for a deeper, more personal walk with God.",
    ],
    details: bookDetails(144, 2016),
  },
  {
    slug: "dressing-for-your-destination",
    kind: "book",
    title: "Dressing for Your Destination",
    heading: [{ text: "Dressing for Your " }, { text: "Destination", accent: true }],
    blurb: "Preparing today for the future God has promised.",
    year: 2013,
    cover: "paper",
    image: bookCover("dressing-for-your-destination", "Dressing for Your Destination"),
    formats: [paperback(6500, 12.99), ebook(3500, 6.99)],
    description: [
      "Where you are going should shape how you prepare. Dressing for Your Destination is a call to clothe yourself today for the future God has promised.",
      "Rev. Stella encourages readers to see themselves as God sees them, and to grow in the character, conduct and faith their destiny will require.",
    ],
    details: bookDetails(168, 2013),
  },
  {
    slug: "divine-visitation",
    kind: "book",
    title: "Divine Visitation",
    heading: [{ text: "Divine " }, { text: "Visitation", accent: true }],
    blurb: "Positioning your life for the presence of God.",
    year: 2010,
    cover: "linen",
    image: bookCover("divine-visitation", "Divine Visitation"),
    formats: [paperback(6000, 11.99), ebook(3500, 6.99)],
    description: [
      "When God visits, nothing stays the same. Divine Visitation looks at what it means to be visited by God, and how a life is changed by His presence.",
      "Rev. Stella encourages believers to make room for God, to recognise the seasons of His visitation and to respond with open hearts.",
    ],
    details: bookDetails(152, 2010),
  },
  {
    slug: "school-of-prayer",
    kind: "course",
    title: "School of Prayer",
    heading: [{ text: "School of " }, { text: "Prayer", accent: true }],
    blurb: "An eight-week course in building a daily life of prayer.",
    year: 2025,
    meta: "8 weeks · Online",
    cover: "graphite",
    formats: [
      {
        id: "course",
        label: "Online course",
        price: { ngn: 45000, usd: 49 },
        note: "Self-paced video lessons and a workbook",
        buy: DIGITAL,
      },
    ],
    description: [
      "School of Prayer is eight weekly lessons for men and women who want to grow from occasional prayer into a steady life of communion with God.",
      "Each lesson is a teaching video from Rev. Stella, followed by exercises in the workbook to practise during the week. Work through it alone at your own pace, or gather a small group and go through it together.",
    ],
    details: [
      { label: "Lessons", value: "8" },
      { label: "Length", value: "8 weeks" },
      { label: "Format", value: "Video lessons and workbook" },
      { label: "Pace", value: "Self-paced" },
    ],
    contents: [
      "Why We Pray",
      "The Pattern of the Lord's Prayer",
      "Praying the Word",
      "Fasting and Prayer",
      "Intercession",
      "Praying in the Spirit",
      "Prayer Watches",
      "A Lifestyle of Prayer",
    ],
    excerpt: [
      { text: "Prayer is not a duty we perform. It is a " },
      { text: "friendship", accent: true },
      { text: " we keep." },
    ],
  },
  {
    slug: "women-of-purpose-mentorship",
    kind: "course",
    title: "Women of Purpose Mentorship",
    heading: [{ text: "Women of " }, { text: "Purpose", accent: true }, { text: " Mentorship" }],
    blurb: "Six weeks of teaching and mentoring for women in ministry and leadership.",
    year: 2026,
    meta: "6 weeks · Live online",
    cover: "linen",
    formats: [
      {
        id: "mentorship",
        label: "Live online",
        price: { ngn: 60000, usd: 69 },
        note: "Live online sessions, limited places",
        buy: [ORDER_ON_WHATSAPP, ORDER_BY_EMAIL],
      },
    ],
    description: [
      "Since founding the Women of Purpose fellowship in 2002, Rev. Stella has poured into women who carry a call to lead. This mentorship gathers a small group for six weeks of live teaching, questions and prayer.",
      "Sessions cover calling and character, leading in the church and the home, and staying strong for the long road of ministry. Places are limited so that every woman is known by name.",
    ],
    details: [
      { label: "Sessions", value: "6" },
      { label: "Length", value: "6 weeks" },
      { label: "Format", value: "Live online" },
      { label: "For", value: "Women in ministry and leadership" },
    ],
  },
  {
    slug: "walking-in-dominion",
    kind: "series",
    title: "Walking in Dominion",
    heading: [{ text: "Walking in " }, { text: "Dominion", accent: true }],
    blurb: "Six messages on living with the authority God has given you.",
    year: 2025,
    meta: "6 messages · Audio + study notes",
    cover: "ember",
    formats: [
      { id: "audio", label: "Audio", price: { ngn: 6000, usd: 12 }, note: "MP3 download", buy: DIGITAL },
      {
        id: "audio-notes",
        label: "Audio + study notes",
        price: { ngn: 8000, usd: 15 },
        note: "MP3 download and a PDF study guide",
        buy: DIGITAL,
      },
    ],
    description: [
      "From the first page of Genesis, God gave His people a mandate to rule and to steward. In this six-part series Rev. Stella unpacks what that dominion means for believers today.",
      "The messages move from the authority of the believer to its practice in the places we live every day: over fear, in the home and at work. The study notes add scriptures and questions for each message.",
    ],
    details: [
      { label: "Messages", value: "6" },
      { label: "Total length", value: "4 h 10 min" },
      { label: "Includes", value: "Audio and study notes" },
    ],
    contents: [
      "Created to Rule",
      "The Authority of the Believer",
      "Dominion over Fear",
      "Dominion in the Home",
      "Dominion at Work",
      "Keeping Your Ground",
    ],
    excerpt: [
      { text: "What God has placed in your hands, He expects you to " },
      { text: "steward", accent: true },
      { text: "." },
    ],
  },
  {
    slug: "the-fire-on-the-altar",
    kind: "series",
    title: "The Fire on the Altar",
    heading: [{ text: "The Fire on the " }, { text: "Altar", accent: true }],
    blurb: "Five messages on prayer, revival and keeping your fire burning.",
    year: 2023,
    meta: "5 messages · Audio",
    cover: "flare",
    formats: [{ id: "audio", label: "Audio download", price: { ngn: 5000, usd: 10 }, note: "MP3 download", buy: DIGITAL }],
    description: [
      "\"The fire shall ever be burning upon the altar; it shall never go out.\" These five messages, first preached at a week of revival meetings, call believers back to the place of prayer.",
      "Rev. Stella speaks plainly about what quenches a spiritual fire and what keeps it alive, and closes the series with a message on carrying revival from the meeting into everyday life.",
    ],
    details: [
      { label: "Messages", value: "5" },
      { label: "Total length", value: "3 h 25 min" },
      { label: "Includes", value: "Audio" },
    ],
  },
];
