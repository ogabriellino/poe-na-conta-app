import { describe, expect, it } from "vitest";
import { emailInterno, esquemaSenhaNova, esquemaUsuario } from "@/lib/usuario";

describe("usuário", () => {
  it("ignora maiúsculas e espaços nas pontas", () => {
    expect(esquemaUsuario.parse("  Ana.Silva ")).toBe("ana.silva");
  });

  it.each(["ab", "a".repeat(31), "ana silva", "joão", "ana@x", ".ana", "ana."])(
    "recusa %j",
    (usuario) => {
      expect(esquemaUsuario.safeParse(usuario).success).toBe(false);
    },
  );

  it("gera o e-mail interno", () => {
    expect(emailInterno("ana.silva")).toBe("ana.silva@poe-na-conta.internal");
  });
});

describe("senha nova", () => {
  it.each([
    ["1234567", false],
    ["12345678", true],
    ["a".repeat(72), true],
    ["ã".repeat(37), false],
  ])("%j: %s", (senha, vale) => {
    expect(esquemaSenhaNova.safeParse(senha).success).toBe(vale);
  });
});
