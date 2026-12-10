import { configDefaults, defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Integration tests need the test database: `npm run test:integration`.
    exclude: [...configDefaults.exclude, "**/*.int.test.ts", "**/*.e2e.test.ts"],
  },
});
