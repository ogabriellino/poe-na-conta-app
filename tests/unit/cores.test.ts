import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { corEntrada, corFundo, corMarca, corPrincipal } from "@/lib/cores";

const tema = readFileSync("src/app/tema.css", "utf8");
const cor = (nome: string): string => {
  const valor = tema.match(new RegExp(`--cor-${nome}:\\s*([^;]+);`))![1];
  const outra = valor.match(/^var\(--cor-(.+)\)$/);
  return outra ? cor(outra[1]) : valor;
};

function contraste(a: string, b: string) {
  const luz = (hex: string) => {
    const [r, g, azul] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * azul;
  };
  const [menor, maior] = [luz(a), luz(b)].sort((x, y) => x - y);
  return (maior + 0.05) / (menor + 0.05);
}

describe("cores", () => {
  it("as cores fora do CSS são as do tema", () => {
    expect(corMarca).toBe(cor("marca"));
    expect(corPrincipal).toBe(cor("principal"));
    expect(corEntrada).toBe(cor("entrada"));
    expect(corFundo).toBe(cor("fundo"));
  });

  it("nenhum componente usa cor solta", () => {
    const soltas = globSync("src/{app,components,features}/**/*.tsx").filter(
      (f) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(readFileSync(f, "utf8")),
    );
    expect(soltas).toEqual([]);
  });

  it.each([
    ["sobre-marca", "marca"],
    ["sobre-marca-suave", "marca"],
    ["sobre-principal", "principal"],
    ["sobre-selecao", "selecao"],
    ["sobre-secundaria", "secundaria"],
    ["texto", "fundo"],
    ["texto-suave", "fundo"],
    ["sobre-selo", "selo"],
    ["erro", "divida-fundo"],
    ["divida", "superficie"],
    ["recebido", "recebido-fundo"],
    ["sobre-aviso", "aviso"],
  ])("%s sobre %s tem contraste para leitura", (texto, fundo) => {
    expect(contraste(cor(texto), cor(fundo))).toBeGreaterThanOrEqual(4.5);
  });
});
