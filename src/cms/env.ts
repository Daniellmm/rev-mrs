import path from "node:path";

/** Reads an environment variable the CMS cannot run without. Throws, naming it, when it is unset or empty. */
export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name} (see .env.example)`);
  return value;
}

/** The absolute folder uploads are stored under: `UPLOADS_DIR`, default `./media`, resolved against the working directory. */
export function uploadsDir(): string {
  return path.resolve(process.cwd(), process.env.UPLOADS_DIR || "./media");
}
