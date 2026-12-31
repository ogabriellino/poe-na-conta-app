import { expect, it } from "vitest";
import { centavosDigitados, formatarReais } from "@/lib/dinheiro";

it.each([
  ["", null],
  ["R$ ", null],
  ["0", 0],
  ["5", 5],
  ["R$ 0,051", 51],
  ["R$ 12,50", 1250],
  ["R$ 1.234,56", 123456],
  ["123456789", 1234567],
])("lê %j como %s centavos", (texto, centavos) => {
  expect(centavosDigitados(texto)).toBe(centavos);
});

it("digitar algarismo por algarismo monta o valor", () => {
  let campo = "";
  for (const tecla of "1250") {
    campo = formatarReais(centavosDigitados(campo + tecla)!);
  }
  expect(centavosDigitados(campo)).toBe(1250);
});
