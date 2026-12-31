import { expect, test } from "@playwright/test";

for (const rota of ["/", "/vender", "/perfil", "/admin", "/admin/devedores"]) {
  test(`sem login, ${rota} leva para a entrada`, async ({ page }) => {
    await page.goto(rota);
    await expect(page).toHaveURL("/entrar");
  });
}

test("credenciais erradas mostram o erro e mantêm o usuário", async ({
  page,
}) => {
  await page.goto("/entrar");
  await page.getByLabel("Usuário").fill("nao.existe");
  await page.getByLabel("Senha").fill("senha-errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Usuário ou senha incorretos.")).toBeVisible();
  await expect(page.getByLabel("Usuário")).toHaveValue("nao.existe");
  await expect(page.getByLabel("Senha")).toHaveValue("");
});
