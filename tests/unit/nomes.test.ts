import { describe, expect, it } from "vitest";
import { parecidos, simplificar } from "@/lib/nomes";
import { novoId } from "@/lib/id";

const pessoas = [
  "Débora Gonçalves",
  "Thiago Moreira",
  "Ana Clara Souza",
  "Ana Beatriz Lima",
  "Matheus",
].map((nome) => ({ nome }));
const achar = (nome: string) => parecidos(nome, pessoas).map((p) => p.nome);

describe("parecidos", () => {
  it.each([
    ["debora goncalves", ["Débora Gonçalves"]],
    ["Deborah", ["Débora Gonçalves"]],
    ["Tiago Moreira", ["Thiago Moreira"]],
    ["Tiago Souza", []],
    ["Ana", ["Ana Clara Souza", "Ana Beatriz Lima"]],
    ["Ana Sousa", ["Ana Clara Souza"]],
    ["Mateus Rocha", ["Matheus"]],
    ["Lucas", []],
    ["Jo", []],
    ["", []],
  ])("%s", (nome, esperado) => {
    expect(achar(nome)).toEqual(esperado);
  });
});

it("simplificar tira acentos, maiúsculas e espaços a mais", () => {
  expect(simplificar("  JOÃO   da Conceição ")).toBe("joao da conceicao");
});

it("novoId gera um UUID válido e diferente a cada vez", () => {
  expect(novoId()).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
  expect(novoId()).not.toBe(novoId());
});
