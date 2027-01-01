// DDDs em uso no Brasil.
const ddds =
  /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])/;

/**
 * Lê um telefone digitado ou colado e devolve 55 + DDD + número, só com
 * dígitos. Vazio devolve nulo; inválido, `undefined`.
 */
export function normalizarTelefone(texto: string): string | null | undefined {
  if (texto.trim() === "") return null;
  let digitos = texto.replace(/\D/g, "").replace(/^0+/, "");
  // Só com mais de 11 dígitos o 55 é do país: 55 também é DDD.
  if (digitos.length > 11 && digitos.startsWith("55")) {
    digitos = digitos.slice(2).replace(/^0+/, "");
  }
  // Celular tem nove dígitos e começa com 9. O fixo pode ser WhatsApp Business.
  const valido = ddds.test(digitos) && /^..(9\d{8}|[2-5]\d{7})$/.test(digitos);
  return valido ? `55${digitos}` : undefined;
}

/** "5511900000000" vira "(11) 90000-0000". */
export function formatarTelefone(telefone: string): string {
  return telefone.replace(/^55(\d{2})(\d+)(\d{4})$/, "($1) $2-$3");
}
