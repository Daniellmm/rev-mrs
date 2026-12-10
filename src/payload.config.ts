import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Users } from "./cms/collections/Users";
import { requiredEnv } from "./cms/env";

const srcDir = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  secret: requiredEnv("PAYLOAD_SECRET"),
  db: postgresAdapter({ pool: { connectionString: requiredEnv("DATABASE_URL") } }),
  sharp,
  graphQL: { disable: true },
  // Audio messages can be long; nginx allows the same (spec §9).
  upload: { limits: { fileSize: 200 * 1024 * 1024 } },
  admin: {
    user: Users.slug,
    importMap: { baseDir: srcDir },
    meta: { titleSuffix: " · Rev. Stella" },
    timezones: {
      supportedTimezones: [{ label: "Lagos (WAT)", value: "Africa/Lagos" }],
      defaultTimezone: "Africa/Lagos",
    },
  },
  typescript: { outputFile: path.resolve(srcDir, "payload-types.ts") },
  collections: [Users],
});
