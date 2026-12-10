import { loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

const env = loadEnv("test", process.cwd(), "");

/**
 * Tests that drive a running site over HTTP and in a browser (spec §11). Start the server as
 * the plan's "Running against the test database" says, then point E2E_BASE_URL at it.
 */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["src/e2e/**/*.e2e.test.ts"],
    // One server and one database: files must not run at the same time.
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 120_000,
    env,
  },
});
