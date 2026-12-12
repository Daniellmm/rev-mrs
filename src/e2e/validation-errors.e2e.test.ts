import { type ChildProcess, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * A save the server rejects must name the field and the rule, so the dashboard can show the
 * message beside the field. Payload's route handler only passes those details on when the
 * error is an instance of its own ValidationError class; with a second copy of Payload in the
 * production build, an error thrown by the copy the dashboard started fails that check and
 * reaches the editor as a bare "The following field is invalid" toast.
 *
 * Which copy starts Payload depends on the first request after a restart, so this starts its
 * own server from the current build, on the test database, and opens the dashboard first.
 */
const port = 3101;
const base = `http://localhost:${port}`;
let server: ChildProcess;

async function waitForReady(child: ChildProcess): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    let log = "";
    const timer = setTimeout(() => reject(new Error(`next start did not get ready:\n${log}`)), 60_000);
    const read = (chunk: Buffer) => {
      log += chunk.toString();
      if (log.includes("Ready")) {
        clearTimeout(timer);
        resolve();
      }
    };
    child.stdout?.on("data", read);
    child.stderr?.on("data", read);
    child.on("exit", (code) => reject(new Error(`next start exited with ${code}:\n${log}`)));
  });
}

describe("validation errors in the production build", () => {
  beforeAll(async () => {
    const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
    server = spawn(process.execPath, [next, "start", "-p", String(port)], {
      env: { ...process.env, NODE_ENV: "production", DATABASE_URL: process.env.DATABASE_URL_TEST, UPLOADS_DIR: "./media-test" },
    });
    await waitForReady(server);
  });

  afterAll(() => {
    server?.kill();
  });

  it("a rejected save names the field and its rule, even when the dashboard started Payload", async () => {
    expect((await fetch(`${base}/admin/login`)).status).toBe(200);

    const login = await fetch(`${base}/api/users/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
    });
    const { token } = (await login.json()) as { token: string };

    const res = await fetch(`${base}/api/shop-items`, {
      method: "POST",
      headers: { Authorization: `JWT ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        kind: "course",
        heading: "New *Thing*",
        blurb: "A test that should not be saved.",
        year: 2026,
        meta: "4 weeks · Online",
        cover: "ember",
        description: "It has no formats.",
        _status: "published",
      }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { errors: { data?: { errors?: { path: string; message: string }[] } }[] };
    expect(body.errors[0].data?.errors).toEqual([expect.objectContaining({ path: "formats", message: "Add at least one format." })]);
  });
});
