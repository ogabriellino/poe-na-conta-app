import type { ComponentProps, ReactNode } from "react";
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
    <div className="mx-auto flex h-dvh max-w-xl flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      <Navegacao area={area} />
    </div>
  );
}
