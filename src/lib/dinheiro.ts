const formatoReais = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Formata um valor em centavos (inteiro), como é guardado no banco. */
export function formatarReais(centavos: number): string {
  if (!Number.isSafeInteger(centavos)) {
    throw new RangeError(`Valor em centavos inválido: ${centavos}`);
  }
  return formatoReais.format(centavos / 100);
}

/** Maior valor aceito em um campo: R$ 99.999,99. */
const maximoDigitos = 7;

/**
 * Lê os algarismos de um campo como centavos: "R$ 12,50" vira 1250. Sem
 * algarismos, devolve nulo. Os que passam do máximo são ignorados.
 */
export function centavosDigitados(texto: string): number | null {
  const digitos = texto.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digitos === "" ? null : Number(digitos.slice(0, maximoDigitos));
}
