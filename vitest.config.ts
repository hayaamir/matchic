import { fileURLToPath } from "url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("./", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^server-only$/, replacement: `${root}tests/serverOnly.ts` },
      { find: /^@\//, replacement: root },
    ],
  },
  test: { include: ["tests/**/*.test.ts"], fileParallelism: false },
});
