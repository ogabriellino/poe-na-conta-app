import { describe, expect, it } from "vitest";
import { formatarTelefone, normalizarTelefone } from "@/lib/telefone";

describe("normalizarTelefone", () => {
  it.each([
    ["11 90000-0001", "5511900000001"],
    ["(11) 90000-0001", "5511900000001"],
    ["+55 11 90000-0001", "5511900000001"],
    ["011 90000 0001", "5511900000001"],
    ["55 011 90000-0001", "5511900000001"],
    ["5511900000001", "5511900000001"],
    ["11 3000-0001", "551130000001"],
    ["551130000001", "551130000001"],
    // 55 também é DDD, no Rio Grande do Sul.
    ["55 90000-0001", "5555900000001"],
    ["+55 55 90000-0001", "5555900000001"],
  ])("%s vira %s", (texto, esperado) => {
    expect(normalizarTelefone(texto)).toBe(esperado);
  });

  it("vazio é sem telefone", () => {
    expect(normalizarTelefone("  ")).toBeNull();
  });

  it.each([
    ["90000-0001", "sem DDD"],
    ["11 8000-0001", "celular sem o nono dígito"],
    ["11 80000-0001", "nove dígitos sem começar com 9"],
    ["20 90000-0001", "DDD que não existe"],
    ["11 90000-00012", "dígito a mais"],
    ["não tem", "sem dígitos"],
  ])("recusa %s (%s)", (texto) => {
    expect(normalizarTelefone(texto)).toBeUndefined();
  });
});

it("formatarTelefone mostra DDD e número", () => {
  expect(formatarTelefone("5511900000001")).toBe("(11) 90000-0001");
  expect(formatarTelefone("551130000001")).toBe("(11) 3000-0001");
});
