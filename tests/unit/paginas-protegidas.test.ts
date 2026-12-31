import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const publicas = ["src/app/(auth)/entrar/page.tsx"];
const paginas = globSync("src/app/**/page.tsx")
  .map((caminho) => caminho.replaceAll("\\", "/"))
  .filter((caminho) => !publicas.includes(caminho));

const acoes = globSync("src/features/*/actions.ts")
  .map((caminho) => caminho.replaceAll("\\", "/"))
  .filter((caminho) => caminho !== "src/features/acesso/actions.ts")
  .flatMap((caminho) =>
    readFileSync(caminho, "utf8")
      .split(/^export async function /m)
      .slice(1)
      .map((codigo) => ({
        acao: `${caminho}: ${codigo.split("(")[0]}`,
        codigo,
      })),
  );

// Qualquer pessoa pode chamar uma ação direto, sem abrir a página dela.
describe("ações protegidas", () => {
  it("encontra as ações", () => {
    expect(acoes.length).toBeGreaterThan(0);
  });

  it.each(acoes)("$acao confere o acesso antes de tudo", ({ codigo }) => {
    expect(codigo).toMatch(/\{\n  await exigir(Usuario|Admin)\(\);/);
  });
});

// O layout não protege a página: cada uma precisa conferir o acesso.
describe("páginas protegidas", () => {
  it("encontra as páginas", () => {
    expect(paginas.length).toBeGreaterThan(5);
  });

  it.each(paginas)("%s confere o acesso", (caminho) => {
    const guarda = caminho.includes("/admin/")
      ? "await exigirAdmin()"
      : "await exigirUsuario()";
    expect(readFileSync(caminho, "utf8")).toContain(guarda);
  });
});
