import { expect, test } from "@playwright/test";

test("a página inicial abre no celular, em português", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(
    page.getByRole("heading", { name: "Põe na Conta" }),
  ).toBeVisible();
});
