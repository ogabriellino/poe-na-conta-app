import { describe, expect, it } from "vitest";
import { formatarReais } from "@/lib/dinheiro";

// O Intl separa "R$" do número com um espaço inseparável.
const nbsp = "\u00a0";

describe("formatarReais", () => {
  it.each([
    [0, `R$${nbsp}0,00`],
    [5, `R$${nbsp}0,05`],
    [1600, `R$${nbsp}16,00`],
    [123456789, `R$${nbsp}1.234.567,89`],
    [-1500, `-R$${nbsp}15,00`],
  ])("formata %i centavos", (centavos, esperado) => {
    expect(formatarReais(centavos)).toBe(esperado);
  });

  it.each([10.5, NaN, Infinity])("recusa %s", (valor) => {
    expect(() => formatarReais(valor)).toThrow(RangeError);
  });
});
