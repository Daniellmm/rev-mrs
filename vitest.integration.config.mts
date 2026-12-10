import { loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

const env = loadEnv("test", process.cwd(), "");

/** Tests that run Payload against the `revstella_test` database (spec §10). */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["src/**/*.int.test.ts"],
    // One database: files must not run at the same time.
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 180_000,
    env: { ...env, DATABASE_URL: env.DATABASE_URL_TEST, UPLOADS_DIR: "./media-test" },
  },
});
