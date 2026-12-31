import type { ComponentProps, ReactNode } from "react";
import { FaixaTopo } from "./faixa-topo";
import { Navegacao } from "./navegacao";

/** Moldura das telas: o conteúdo rola e a navegação fica sempre visível. */
export function Area({
  area,
  children,
}: {
  area: ComponentProps<typeof Navegacao>["area"];
  children: ReactNode;
}) {
  return (
    <div
      data-tela="area"
      className="mx-auto flex h-dvh max-w-xl flex-col bg-fundo"
    >
      <FaixaTopo cor="bg-marca" />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-none">
        {children}
      </div>
      <Navegacao area={area} />
    </div>
  );
}
