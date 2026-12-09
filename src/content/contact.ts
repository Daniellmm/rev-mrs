// PLACEHOLDER CONTENT: replace with the client's real details
import type { ContactContent } from "./types";

export const contactContent: ContactContent = {
  hero: {
    label: "Contact",
    title: [{ text: "Get in " }, { text: "touch", accent: true }],
    intro: "Write, call or send a WhatsApp message to the ministry. We'd love to hear from you.",
  },
  channels: {
    label: "Ways to reach the ministry",
    email: { label: "Email", action: "Write to us", subject: "Hello from the website" },
    phone: { label: "Call", action: "Call the ministry" },
    whatsapp: {
      label: "WhatsApp",
      action: "Start a chat", 
      message: "Hello, I'd like to get in touch with the ministry.",
    },
  },
  topics: {
    label: "What it's about",
    heading: [{ text: "How can we " }, { text: "help", accent: true }, { text: "?" }],
    intro: "Choose what you're writing about and your message will start with the details we need.",
    email: "Email",
    whatsapp: "WhatsApp",
    items: [
      {
        id: "invitations",
        title: "Invite Rev. Stella",
        blurb: "To minister at your church, conference or retreat. Tell us the date, the place and the kind of gathering.",
        subject: "Ministry invitation",
        message: "Hello, I'd like to invite Rev. Stella to minister at our gathering.",
      },
      {
        id: "prayer",
        title: "Prayer requests",
        blurb: "Share what you would like the ministry to stand with you in prayer about.",
        subject: "Prayer request",
        message: "Hello, I'd like to send a prayer request.",
      },
      {
        id: "orders",
        title: "Books and bulk orders",
        blurb: "Questions about an order, or books for a church, bookshop or conference book table.",
        subject: "Book order",
        message: "Hello, I have a question about ordering books.",
        link: { label: "Visit the shop", href: "/shop" },
      },
      {
        id: "media",
        title: "Media and partnerships",
        blurb: "Interviews, features, and partnering with the work of the ministry.",
        subject: "Media and partnerships",
        message: "Hello, I'm getting in touch about media or a partnership.",
      },
      {
        id: "general",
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
    directions: "Get directions",
    map: "Map showing the office",
  },
  follow: {
    label: "Follow",
    heading: [{ text: "Stay " }, { text: "connected", accent: true }],
    intro: "New messages, teachings and event news, on the platforms you already use.",
  },
};
