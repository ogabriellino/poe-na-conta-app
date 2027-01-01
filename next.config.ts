import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No desenvolvimento, o Next.js mostraria no terminal o que os formulários
  // enviam, inclusive senhas.
  logging: { serverFunctions: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
