"use client";

import { useEffect } from "react";
import { Botao } from "./ui/botao";
import { Falha } from "./ui/estados";

/** Tela de erro comum às áreas, usada nos arquivos `error.tsx`. */
export function TentarDeNovo({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);

  return (
    <Falha titulo="Algo deu errado">
      <p>Confira a internet e tente de novo.</p>
      <Botao onClick={() => retry()}>Tentar de novo</Botao>
    </Falha>
  );
}
