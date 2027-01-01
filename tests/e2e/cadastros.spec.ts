import { expect, test, type Page } from "@playwright/test";
import {
  criarConta,
  limpar,
  marca,
  suspenderEventoAtivo,
  type Conta,
} from "../rls/banco";

// Eventos, cardápio e participantes, com contas temporárias no Supabase de
// desenvolvimento. Para guardar imagens das telas, defina CAPTURAS com a pasta.

let admin: Conta;
let vendedor: Conta;
const evento = `${marca} Treino`;

test.describe.configure({ mode: "serial" });
test.setTimeout(60_000);

test.beforeAll(async () => {
  limpar();
  suspenderEventoAtivo();
  [admin, vendedor] = await Promise.all([
    criarConta("admin"),
    criarConta("vendedor"),
  ]);
});
test.afterAll(() => limpar());

async function entrar(page: Page, conta: Conta) {
  await page.goto("/entrar");
  await page.getByLabel("Usuário").fill(conta.usuario);
  await page.getByLabel("Senha").fill(conta.senha);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).not.toHaveURL("/entrar");
}

async function capturar(page: Page, nome: string) {
  const pasta = process.env.CAPTURAS;
  if (pasta) await page.screenshot({ path: `${pasta}/${nome}.png` });
}

const botao = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("o admin prepara o evento", async ({ page }) => {
  await entrar(page, admin);

  await test.step("sem evento, as telas dizem o que fazer", async () => {
    await page.goto("/admin/cardapio");
    await page.getByRole("link", { name: "Ver eventos" }).click();
    await expect(page).toHaveURL("/admin/eventos");
  });

  await test.step("cria e ativa um evento de teste", async () => {
    await botao(page, "Novo evento").click();
    await page.getByLabel("Nome").fill(evento);
    await page.getByLabel("Início").fill("2027-02-05");
    await page.getByLabel("Fim", { exact: true }).fill("2027-02-01");
    await page.getByRole("switch", { name: "Evento de teste" }).click();
    await botao(page, "Criar evento").click();
    await expect(page.getByText("não pode ser antes do início")).toBeVisible();
    await capturar(page, "evento-novo");
    // O erro não apaga o que foi digitado.
    await expect(page.getByLabel("Nome")).toHaveValue(evento);
    await page.getByLabel("Fim", { exact: true }).fill("2027-02-09");
    await botao(page, "Criar evento").click();
    await page.getByRole("button", { name: evento }).click();
    await botao(page, "Ativar evento").click();
    await expect(page.getByText("Evento de teste: nada aqui")).toBeVisible();
    await expect(page.getByText("Ativo", { exact: true })).toBeVisible();
    await capturar(page, "eventos");
  });

  await test.step("monta o cardápio", async () => {
    await page.goto("/admin/cardapio");
    for (const [nome, icone] of [
      ["Lanches", "Pizza"],
      ["Bebidas", "Refrigerante ou suco"],
    ]) {
      if (nome === "Lanches") await botao(page, "Cadastrar").click();
      else {
        await botao(page, "Organizar categorias").click();
        await botao(page, "Nova categoria").click();
      }
      await page.getByLabel("Nome", { exact: true }).fill(nome);
      await page.getByRole("radio", { name: icone, exact: true }).check({
        force: true,
      });
      await capturar(page, "categoria-nova");
      await botao(page, "Criar categoria").click();
      await expect(
        page.getByRole("dialog", { name: "Nova categoria" }),
      ).toBeHidden();
    }
    await capturar(page, "categorias");
    await botao(page, "Descer Lanches").click();
    await expect(botao(page, "Descer Lanches")).toBeDisabled();
    await botao(page, "Fechar").click();

    for (const [nome, categoria, preco] of [
      ["Mini pizza", "Lanches", "800"],
      ["Suco", "Bebidas", "500"],
    ]) {
      await botao(page, "Cadastrar").click();
      await page.getByLabel("Nome", { exact: true }).fill(nome);
      await page.getByRole("radio", { name: categoria }).check({ force: true });
      await page.getByLabel("Preço").fill(preco);
      await capturar(page, "produto-novo");
      await botao(page, "Cadastrar produto").click();
      await expect(page.getByText(nome, { exact: true })).toBeVisible();
      await expect(page.getByRole("dialog")).toBeHidden();
    }
    const suco = page.getByRole("switch", { name: "Suco disponível" });
    await suco.click();
    await expect(suco).not.toBeChecked();
    await page.reload();
    await expect(suco).not.toBeChecked();
    await expect(page.getByText("R$ 8,00")).toBeVisible();
    await capturar(page, "cardapio");
  });

  await test.step("prepara outro evento sem ativá-lo", async () => {
    await page.goto("/admin/eventos");
    await botao(page, "Novo evento").click();
    await page.getByLabel("Nome").fill(`${marca} Retiro`);
    await page.getByLabel("Início").fill("2027-03-05");
    await page.getByLabel("Fim", { exact: true }).fill("2027-03-09");
    await page.getByLabel("Copiar o cardápio de").selectOption(evento);
    await capturar(page, "evento-copia");
    await botao(page, "Criar evento").click();
    await page.getByRole("button", { name: `${marca} Retiro` }).click();
    await capturar(page, "evento-aberto");
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Produtos" })
      .click();
    await expect(page.getByText("(não está ativo)")).toBeVisible();
    // O evento ativo é de teste, mas o desta tela não é.
    await expect(page.getByText("Evento de teste: nada aqui")).toBeHidden();
    // Copiado do outro, com o esgotado de volta.
    await expect(
      page.getByRole("switch", { name: "Suco disponível" }),
    ).toBeChecked();
    await capturar(page, "cardapio-copia");
  });

  await test.step("importa a planilha só depois de corrigir os erros", async () => {
    await page.goto("/admin/participantes");
    await page.getByRole("link", { name: "Colar da planilha" }).click();
    const linhas = (zap: string) =>
      [
        "Nome\tIgreja\tFamília\tWhatsApp\tResponsável\tComanda",
        `Maria Teste\tIgreja Central\tF01\t${zap}\tsim`,
        "Lucas Teste\tIgreja Central\tF01",
        "Mariana Teste\tIgreja Central\tF01\t\t\tindividual",
        "Thiago Fictício\tIgreja da Vila\t\t11 90000-0002",
      ].join("\n");
    const campo = page.getByLabel("Cole as linhas copiadas");
    await campo.fill(linhas("90000-0001"));
    await expect(page.getByText("WhatsApp: use DDD e número")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Importar/ }),
    ).toBeDisabled();
    await capturar(page, "importar-erro");
    await campo.fill(linhas("11 90000-0001"));
    await capturar(page, "importar");
    await botao(page, "Importar 4 participantes").click();
    await expect(page).toHaveURL("/admin/participantes");
    await expect(
      page.getByText("4 participantes", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Na comanda de Maria Teste")).toBeVisible();
    await capturar(page, "participantes");
  });

  await test.step("troca a comanda de um participante", async () => {
    await page.getByRole("button", { name: /^Mariana Teste/ }).click();
    await page
      .getByRole("radio", { name: /^Da família/ })
      .check({ force: true });
    await capturar(page, "participante");
    await botao(page, "Salvar alterações").click();
    await expect(page.getByText("Na comanda de Maria Teste")).toHaveCount(2);

    await page.getByRole("button", { name: /^Maria Teste/ }).click();
    await page
      .getByRole("radio", { name: /^Individual/ })
      .check({ force: true });
    await botao(page, "Salvar alterações").click();
    await expect(
      page.getByText("Escolha outro responsável antes"),
    ).toBeVisible();
  });
});

test("o vendedor cadastra na hora, sem ver telefones", async ({ page }) => {
  await entrar(page, vendedor);
  await expect(page.getByText("Evento de teste: nada aqui")).toBeVisible();
  await page.getByRole("link", { name: "Contas" }).click();
  await expect(page.getByText("Na comanda de Maria Teste")).toHaveCount(2);
  expect(await page.content()).not.toMatch(/90000-?000\d/);

  await botao(page, "Cadastrar").click();
  await page.getByLabel("Nome completo").fill("Tiago Ficticio");
  const parecido = page.getByRole("button", { name: /Thiago Fictício/ });
  await expect(parecido).toBeVisible();
  await capturar(page, "cadastro-na-hora");

  await page.getByLabel("Nome completo").fill("Ana Nova");
  await expect(parecido).toBeHidden();
  await page.getByLabel("Igreja").fill("Igreja Central");
  await page.getByLabel("WhatsApp").fill("11 90000-0009");
  await botao(page, "Cadastrar participante").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("Ana Nova", { exact: true })).toBeVisible();
  await capturar(page, "contas");

  await page.goto("/admin/eventos");
  await expect(page).toHaveURL("/vender");
});
