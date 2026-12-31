import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Usa o Supabase de desenvolvimento de verdade, por isso fica fora do `npm test`.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/rls/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 90_000,
  },
});
