import { readFileSync } from "node:fs";
import path from "node:path";
import puppeteer, { type Browser, type Page } from "puppeteer";
import type * as P from "@/payload-types";

/** The running site under test. */
export const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3100";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: the e2e tests log in as the seeded admin.`);
  return value;
}

/** Logs in as the seeded admin and returns the JWT for `Authorization: JWT <token>`. */
export async function apiLogin(): Promise<string> {
  const res = await fetch(`${baseUrl}/api/users/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: requiredEnv("ADMIN_EMAIL"), password: requiredEnv("ADMIN_PASSWORD") }),
  });
  const body = (await res.json()) as { token?: string };
  if (!res.ok || !body.token) throw new Error(`Admin login failed with ${res.status}.`);
  return body.token;
}

const AUDIO_TYPES: Record<string, string> = { ".m4a": "audio/mp4", ".mp3": "audio/mpeg", ".wav": "audio/wav" };

/** Uploads `file` to Audio messages under the name `name`, with `data` as its fields. */
export async function uploadAudio(token: string, file: string, name: string, data: object): Promise<P.AudioMessage> {
  const form = new FormData();
  const type = AUDIO_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  form.append("file", new Blob([readFileSync(file)], { type }), name);
  form.append("_payload", JSON.stringify(data));
  const res = await fetch(`${baseUrl}/api/audio-messages`, { method: "POST", headers: { Authorization: `JWT ${token}` }, body: form });
  const body = (await res.json()) as { doc?: P.AudioMessage; errors?: unknown };
  if (!res.ok || !body.doc) throw new Error(`Audio upload failed with ${res.status}: ${JSON.stringify(body.errors ?? body)}`);
  return body.doc;
}

/** Deletes an audio message (and its file) as the admin. */
export async function deleteAudio(token: string, id: number): Promise<void> {
  const res = await fetch(`${baseUrl}/api/audio-messages/${id}`, { method: "DELETE", headers: { Authorization: `JWT ${token}` } });
  if (!res.ok) throw new Error(`Deleting audio message ${id} failed with ${res.status}.`);
}

/** A headless browser for the admin and preview flows. */
export function openBrowser(): Promise<Browser> {
  return puppeteer.launch();
}

/**
 * Logs `page`'s browser context in as the seeded admin, so the dashboard and the preview
 * route see its login cookie. The flows test editing, not the login form.
 */
export async function browserLogin(page: Page): Promise<void> {
  await page.goto(`${baseUrl}/admin/login`, { waitUntil: "load" });
  const status = await page.evaluate(
    async (email, password) =>
      (
        await fetch("/api/users/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, password }),
          credentials: "include",
        })
      ).status,
    requiredEnv("ADMIN_EMAIL"),
    requiredEnv("ADMIN_PASSWORD"),
  );
  if (status !== 200) throw new Error(`Admin login in the browser failed with ${status}.`);
}
