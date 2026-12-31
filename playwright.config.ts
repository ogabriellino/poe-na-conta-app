import { defineConfig } from "@playwright/test";

const porta = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  // Os testes dividem o mesmo banco e o único evento ativo: um por vez.
  workers: 1,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${porta}`,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
  },
  // Testa a versão compilada: rode `npm run build` antes.
  webServer: {
    command: `npm run start -- --port ${porta}`,
    url: `http://localhost:${porta}`,
  },
});
