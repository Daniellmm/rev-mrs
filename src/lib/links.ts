/** Links that open the visitor's own WhatsApp, mail app or phone, built from the site's contact details. */

export function whatsappHref(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function emailHref(email: string, subject: string, body?: string): string {
  const query = `subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
  return `mailto:${email}?${query}`;
}

/** A Google Maps view of a place, for an iframe. Searching by the name Google lists it under puts the pin on it. */
export function mapEmbedHref(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}

/** Directions to a place in Google Maps (the Maps app on a phone). The place id picks the exact listing. */
export function directionsHref(query: string, placeId?: string): string {
  const place = placeId ? `&destination_place_id=${encodeURIComponent(placeId)}` : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}${place}`;
}

/** Keeps a leading "+" and the digits: spaces, dashes, dots and brackets are for reading, not dialling. */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}
