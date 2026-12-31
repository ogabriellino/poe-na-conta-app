import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const publicas = ["src/app/(auth)/entrar/page.tsx"];
const paginas = globSync("src/app/**/page.tsx")
  .map((caminho) => caminho.replaceAll("\\", "/"))
  .filter((caminho) => !publicas.includes(caminho));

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
