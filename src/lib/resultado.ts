import type { ZodError } from "zod";

/** O que uma ação de servidor devolve ao formulário. */
export type Resultado = {
  feito?: true;
  erro?: string;
  campos?: Record<string, string[] | undefined>;
};

const falhou = "Não foi possível salvar agora. Tente de novo.";

/** Erros do formulário. Os dos campos escondidos viram uma mensagem geral. */
export function camposInvalidos(
  erro: ZodError<Record<string, unknown>>,
): Resultado {
  const campos: Resultado["campos"] = {};
  for (const { path, message } of erro.issues) {
    (campos[String(path[0])] ??= []).push(message);
  }
  const escondido = Object.keys(campos).some((c) => /^(id|evento_id)$/.test(c));
  return escondido ? { erro: falhou } : { campos };
}

/**
 * Resultado de uma função do banco. As recusas por regra (P0001) trazem a
 * mensagem pronta e, no hint, o campo.
 */
export function resultadoDoBanco(
  erro: { code: string; message: string; hint: string | null } | null,
): Resultado {
  if (!erro) return { feito: true };
  if (erro.code !== "P0001") {
    console.error("Falha ao gravar:", erro.code);
    return { erro: falhou };
  }
  return erro.hint
    ? { campos: { [erro.hint]: [erro.message] } }
    : { erro: erro.message };
}
