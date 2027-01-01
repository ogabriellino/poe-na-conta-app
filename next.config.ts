import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só no desenvolvimento: libera o celular na rede de casa. Sem isso, a tela
  // abre pelo IP do computador, mas os botões não respondem.
  allowedDevOrigins: ["192.168.*.*"],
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
