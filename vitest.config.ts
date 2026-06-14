import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: [
        "features/tools/logic/**",
        "lib/intelligence/**",
        "lib/storage/pending-input.ts",
        "lib/storage/tool-ux.ts",
        "features/tools/registry/**",
        "lib/design/tool-icons.tsx",
      ],
    },
  },
});
