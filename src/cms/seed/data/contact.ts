// PLACEHOLDER CONTENT: replace with the client's real details
import type { ContactContent } from "@/content/types";
import { contactUi } from "@/content/ui";

export const contactContent: ContactContent = {
  hero: {
    label: "Contact",
    title: [{ text: "Get in " }, { text: "touch", accent: true }],
    intro: "Write, call or send a WhatsApp message to the ministry. We'd love to hear from you.",
  },
  channels: {
    label: contactUi.channels.label,
    email: { ...contactUi.channels.email, subject: "Hello from the website" },
    phone: contactUi.channels.phone,
    whatsapp: { ...contactUi.channels.whatsapp, message: "Hello, I'd like to get in touch with the ministry." },
  },
  topics: {
    label: "What it's about",
    heading: [{ text: "How can we " }, { text: "help", accent: true }, { text: "?" }],
    intro: "Choose what you're writing about and your message will start with the details we need.",
    email: contactUi.topicLinks.email,
    whatsapp: contactUi.topicLinks.whatsapp,
    items: [
      {
        id: "invite-rev-stella",
        title: "Invite Rev. Stella",
        blurb: "To minister at your church, conference or retreat. Tell us the date, the place and the kind of gathering.",
        subject: "Ministry invitation",
        message: "Hello, I'd like to invite Rev. Stella to minister at our gathering.",
      },
      {
        id: "prayer-requests",
        title: "Prayer requests",
        blurb: "Share what you would like the ministry to stand with you in prayer about.",
        subject: "Prayer request",
        message: "Hello, I'd like to send a prayer request.",
      },
      {
        id: "books-and-bulk-orders",
        title: "Books and bulk orders",
        blurb: "Questions about an order, or books for a church, bookshop or conference book table.",
        subject: "Book order",
        message: "Hello, I have a question about ordering books.",
        link: { label: "Visit the shop", href: "/shop" },
      },
      {
        id: "media-and-partnerships",
        title: "Media and partnerships",
        blurb: "Interviews, features, and partnering with the work of the ministry.",
        subject: "Media and partnerships",
        message: "Hello, I'm getting in touch about media or a partnership.",
      },
      {
        id: "anything-else",
        title: "Anything else",
        blurb: "Questions, testimonies or a word of encouragement.",
        subject: "Hello from the website",
        message: "Hello, I'd like to get in touch with the ministry.",
      },
    ],
  },
  visit: {
    label: "Visit",
    heading: [{ text: "Visit the " }, { text: "office", accent: true }],
    intro: "Rev. Stella's office is at the headquarters of Men of Issachar Vision in Ojoo, Ibadan.",
    directions: contactUi.visit.directions,
    map: contactUi.visit.map,
  },
  follow: {
    label: "Follow",
    heading: [{ text: "Stay " }, { text: "connected", accent: true }],
    intro: "New messages, teachings and event news, on the platforms you already use.",
  },
};
