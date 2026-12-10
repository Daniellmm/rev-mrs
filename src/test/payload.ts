import type { Payload } from "payload";
import { getCms } from "@/lib/cms/client";

/** Payload on the test database. Refuses any other, since the tests delete everything in it. */
export async function getTestPayload(): Promise<Payload> {
  const url = process.env.DATABASE_URL ?? "";
  if (!url.endsWith("/revstella_test")) {
    throw new Error("Integration tests run only against the revstella_test database. Set DATABASE_URL_TEST (see .env.example).");
  }
  return getCms();
}
