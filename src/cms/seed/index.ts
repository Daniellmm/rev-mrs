/**
 * `npm run seed`: fills an empty database with today's content and the first admin, from
 * `ADMIN_EMAIL` and `ADMIN_PASSWORD`. `npm run seed -- --reset` deletes everything first,
 * users included. (`payload run` passes the script only plain arguments, so the npm script ends
 * in `--`, which turns `--reset` into one.)
 */
import config from "@payload-config";
import { getPayload } from "payload";
import { requiredEnv } from "@/cms/env";
import { SEED_ASSETS_DIR, SeedRefusedError, seed } from "./seed";

const payload = await getPayload({ config });

try {
  await seed(payload, {
    reset: process.argv.includes("--reset"),
    assetsDir: SEED_ASSETS_DIR,
    admin: { email: requiredEnv("ADMIN_EMAIL"), password: requiredEnv("ADMIN_PASSWORD") },
  });
  payload.logger.info("Seeded: the content, and the admin user from ADMIN_EMAIL.");
  process.exit(0);
} catch (error) {
  payload.logger.error(error instanceof SeedRefusedError ? error.message : error);
  process.exit(1);
}
