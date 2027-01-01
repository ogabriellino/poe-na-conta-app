"use client";

import type { ComponentProps } from "react";
import { CabecalhoVazio } from "@/components/cabecalho-vazio";
import { TentarDeNovo } from "@/components/tentar-de-novo";

export default function Erro(props: ComponentProps<typeof TentarDeNovo>) {
  return (
    <>
      <CabecalhoVazio />
      <TentarDeNovo {...props} />
    </>
  );
}
