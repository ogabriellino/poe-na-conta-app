"use client";

import { useActionState } from "react";
import { useAviso } from "./aviso";

/** Liga um formulário a uma ação. Quando ela dá certo, avisa e conclui. */
export function useAcao<E extends { feito?: true }>(
  acao: (anterior: E, dados: FormData) => Promise<E>,
  aviso: string,
  aoConcluir?: () => void,
) {
  const avisar = useAviso();
  return useActionState<E, FormData>(async (anterior, dados) => {
    const estado = await acao(anterior as E, dados);
    if (estado.feito) {
      avisar(aviso);
      aoConcluir?.();
    }
    return estado;
  }, {} as Awaited<E>);
}
