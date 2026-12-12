import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";
import { AudioMessages } from "./cms/collections/AudioMessages";
import { EventDates } from "./cms/collections/EventDates";
import { EventProgrammes } from "./cms/collections/EventProgrammes";
import { Images } from "./cms/collections/Images";
import { ShopItems } from "./cms/collections/ShopItems";
import { Users } from "./cms/collections/Users";
import { VideoEdits } from "./cms/collections/VideoEdits";
import { requiredEnv } from "./cms/env";
import { globals } from "./cms/globals";
import { livePreview } from "./cms/live-preview";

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
    livePreview,
    components: {
      graphics: { Logo: "/cms/components/Logo#Logo", Icon: "/cms/components/Icon#Icon" },
    },
    timezones: {
      supportedTimezones: [{ label: "Lagos (WAT)", value: "Africa/Lagos" }],
      defaultTimezone: "Africa/Lagos",
    },
  },
  typescript: { outputFile: path.resolve(srcDir, "payload-types.ts") },
  // In sidebar order: Shop, Events, Media, Admin (spec §5).
  collections: [ShopItems, EventProgrammes, EventDates, Images, VideoEdits, AudioMessages, Users],
  globals,
});
