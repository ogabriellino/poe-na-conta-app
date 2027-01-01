/** Endereço de uma tela do admin para um evento. O ativo dispensa o parâmetro. */
export function comEvento(
  caminho: string,
  evento: { id: string; ativo: boolean },
): string {
  return evento.ativo ? caminho : `${caminho}?evento=${evento.id}`;
}
