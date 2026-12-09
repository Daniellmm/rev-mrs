import { describe, expect, it } from "vitest";
import { directionsHref, emailHref, mapEmbedHref, telHref, whatsappHref } from "./links";

describe("whatsappHref", () => {
  it("builds a WhatsApp link from the digits of the phone number", () =>
    expect(whatsappHref("+234 000 000 0000", "Hello, I'd like to order Arise & Shine (Paperback).")).toBe(
      "https://wa.me/2340000000000?text=Hello%2C%20I'd%20like%20to%20order%20Arise%20%26%20Shine%20(Paperback).",
    ));
});

describe("emailHref", () => {
  it("builds a mailto link with subject and body", () =>
    expect(emailHref("hello@example.com", "Order: Arise & Shine (Paperback)", "Hi")).toBe(
      "mailto:hello@example.com?subject=Order%3A%20Arise%20%26%20Shine%20(Paperback)&body=Hi",
    ));
  it("leaves the body out when there is none", () =>
    expect(emailHref("hello@example.com", "Bulk order")).toBe("mailto:hello@example.com?subject=Bulk%20order"));
});

describe("telHref", () => {
  it("keeps the leading plus and the digits of an international number", () =>
    expect(telHref("+234 803 000 0000")).toBe("tel:+2348030000000"));
  it("drops the dashes, dots and brackets people write numbers with", () =>
    expect(telHref("(0803) 000-00.00")).toBe("tel:08030000000"));
});

describe("mapEmbedHref", () => {
  it("builds a Google Maps embed that searches for the place", () =>
    expect(mapEmbedHref("Men Of Issachar Vision Church, Olororo Ojoo, Ibadan")).toBe(
      "https://www.google.com/maps?q=Men%20Of%20Issachar%20Vision%20Church%2C%20Olororo%20Ojoo%2C%20Ibadan&z=16&output=embed",
    ));
});

describe("directionsHref", () => {
  it("asks Google Maps for directions to the exact listing", () =>
    expect(directionsHref("Men Of Issachar Vision Church, Ibadan", "ChIJS6za3XjtORARzIFtn1mxQwM")).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=Men%20Of%20Issachar%20Vision%20Church%2C%20Ibadan&destination_place_id=ChIJS6za3XjtORARzIFtn1mxQwM",
    ));
  it("falls back to the search text when there is no place id", () =>
    expect(directionsHref("144 Oyo Road, Ibadan")).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=144%20Oyo%20Road%2C%20Ibadan",
    ));
});
