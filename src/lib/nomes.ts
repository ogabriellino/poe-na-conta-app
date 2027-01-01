/** Sem acentos, maiúsculas nem espaços repetidos, para comparar e buscar. */
export function simplificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/** No máximo uma letra a mais, a menos ou trocada: "Tiago" e "Thiago". */
function quaseIguais(a: string, b: string): boolean {
  if (a === b) return true;
  const [curta, longa] = a.length <= b.length ? [a, b] : [b, a];
  if (curta.length < 4 || longa.length - curta.length > 1) return false;
  let i = 0;
  while (i < curta.length && curta[i] === longa[i]) i++;
  const resto = curta.length === longa.length ? i + 1 : i;
  return curta.slice(resto) === longa.slice(i + 1);
}

const partes = (nome: string) =>
  simplificar(nome)
    .split(" ")
    .filter((parte) => parte.length > 2);

/**
 * Pessoas com nome parecido, para evitar cadastro repetido: o primeiro nome
 * bate e, se foi digitado um sobrenome, algum deles também.
 */
export function parecidos<T extends { nome: string }>(
  nome: string,
  pessoas: T[],
  maximo = 3,
): T[] {
  const [primeiro, ...sobrenomes] = partes(nome);
  if (!primeiro) return [];
  return pessoas
    .filter((pessoa) => {
      const [outro = "", ...outros] = partes(pessoa.nome);
      if (!outro.startsWith(primeiro) && !quaseIguais(primeiro, outro)) {
        return false;
      }
      return (
        sobrenomes.length === 0 ||
        outros.length === 0 ||
        sobrenomes.some((x) =>
          outros.some((y) => y.startsWith(x) || quaseIguais(x, y)),
        )
      );
    })
    .slice(0, maximo);
}
