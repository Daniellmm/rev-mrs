// PLACEHOLDER CONTENT: replace with the client's real details
// Titles beyond the five books, every price, format, detail and buy link here are invented for the demo.
import type { BuyOption, ItemFormat, ShopContent, ShopItem } from "./types";

export const shopContent: ShopContent = {
  title: "Books and resources",
  description: "Books, courses and teaching series from Rev. Stella to help you grow in faith, prayer and purpose.",
  coverAuthor: "Rev. Stella",
  featured: { slug: "arise-and-shine", label: "New release" },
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
const audiobook = (ngn: number, usd: number, length: string): ItemFormat => ({
  id: "audiobook",
  label: "Audiobook",
  price: { ngn, usd },
  note: `${length}, read by Rev. Stella`,
  buy: DIGITAL,
});
const bookDetails = (pages: number, year: number) => [
  { label: "Pages", value: String(pages) },
  { label: "Published", value: String(year) },
  { label: "Language", value: "English" },
];

export const shopItems: ShopItem[] = [
  {
    slug: "arise-and-shine",
    kind: "book",
    title: "Arise & Shine",
    heading: [{ text: "Arise & " }, { text: "Shine", accent: true }],
    blurb: "A call to walk boldly in your God-given purpose.",
    year: 2024,
    cover: "ember",
    formats: [paperback(7500, 14.99), ebook(4000, 7.99), audiobook(6000, 11.99, "6 h 20 min")],
    description: [
      "Isaiah's ancient command still rings out: arise, shine, for your light has come. In this book Rev. Stella calls believers out of hiding and into the purpose God prepared for them before they were born.",
      "Drawing on decades of ministry, she shows how to shake off the weight of past seasons, discern the assignment in your hands and walk in it with courage, whether in the home, the church or the marketplace.",
      "Each chapter closes with scriptures to meditate on and questions for personal reflection or group study.",
    ],
    details: bookDetails(212, 2024),
    contents: [
      "The Call to Arise",
      "Shaking Off the Dust",
      "Light for Your Path",
      "Walking Boldly",
      "Purpose in the Waiting",
      "Shining in Dark Places",
      "The Glory Within",
      "Rising Together",
    ],
    excerpt: [
      { text: "You were not made to hide your light. You were made to " },
      { text: "shine", accent: true },
      { text: "." },
    ],
  },
  {
    slug: "grace-for-the-waiting",
    kind: "book",
    title: "Grace for the Waiting",
    heading: [{ text: "Grace for the " }, { text: "Waiting", accent: true }],
    blurb: "Hope and strength for seasons of delay.",
    year: 2021,
    cover: "linen",
    formats: [paperback(6500, 12.99), ebook(3500, 6.99)],
    description: [
      "Every believer knows the ache of a promise that has not yet come to pass. Grace for the Waiting is a gentle companion for those seasons, when heaven seems quiet and the answer seems far away.",
      "Rev. Stella walks through the stories of Abraham, Hannah and Joseph to show that waiting is never wasted in God's hands. It is where character is formed and faith is made strong.",
    ],
    details: bookDetails(176, 2021),
  },
  {
    slug: "a-house-built-on-the-word",
    kind: "book",
    title: "A House Built on the Word",
    heading: [{ text: "A House Built on the " }, { text: "Word", accent: true }],
    blurb: "Raising a home that honours God.",
    year: 2018,
    cover: "graphite",
    formats: [paperback(7000, 13.99), ebook(3500, 6.99), audiobook(5500, 10.99, "5 h 45 min")],
    description: [
      "A home is more than the walls that hold it. In this practical and warm-hearted book, Rev. Stella shares how families can build on the one foundation that stands when the storms come.",
      "From marriage and parenting to prayer at the family altar, each chapter offers biblical wisdom and simple habits that help a household grow together in faith.",
      "Written for couples, parents and anyone preparing to build a home of their own.",
    ],
    details: bookDetails(240, 2018),
  },
  {
    slug: "wells-of-wisdom",
    kind: "book",
    title: "Wells of Wisdom",
    heading: [{ text: "Wells of " }, { text: "Wisdom", accent: true }],
    blurb: "Daily insight from Proverbs for family and work.",
    year: 2014,
    cover: "paper",
    formats: [paperback(6500, 12.99), ebook(3500, 6.99)],
    description: [
      "The book of Proverbs is a well that never runs dry. Wells of Wisdom draws from it day by day, with a short reading and reflection for every morning.",
      "Rev. Stella applies Solomon's sayings to the choices of ordinary life: how we speak, how we work, how we handle money and how we love the people closest to us.",
    ],
    details: bookDetails(198, 2014),
  },
  {
    slug: "the-praying-woman",
    kind: "book",
    title: "The Praying Woman",
    heading: [{ text: "The Praying " }, { text: "Woman", accent: true }],
    blurb: "Building an unshakeable life of prayer.",
    year: 2010,
    cover: "flare",
    formats: [paperback(6000, 11.99), ebook(3500, 6.99), audiobook(5000, 9.99, "4 h 50 min")],
    description: [
      "Rev. Stella's first book was born in the prayer meetings where her ministry began. It is an invitation to make prayer the strength of a woman's life, not an afterthought.",
      "With honesty and encouragement, she teaches how to build a daily rhythm of prayer, how to pray the scriptures and how to stand in the gap for family, church and nation.",
      "Many women's fellowships have used it as a study guide, and it remains a favourite for new believers.",
    ],
    details: bookDetails(164, 2010),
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
      "School of Prayer takes the teaching of The Praying Woman further, in eight weekly lessons for men and women who want to grow from occasional prayer into a steady life of communion with God.",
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
