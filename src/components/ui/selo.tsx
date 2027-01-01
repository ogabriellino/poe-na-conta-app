import type { ReactNode } from "react";

const tons = {
  destaque: "bg-selo text-sobre-selo",
  neutro: "bg-secundaria text-sobre-secundaria",
  bom: "bg-recebido-fundo text-recebido",
  ruim: "bg-divida-fundo text-erro",
};

/** Etiqueta curta de situação. Verde e vermelho são só para estados. */
export function Selo({
  tom,
  children,
}: {
  tom: keyof typeof tons;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex flex-none items-center rounded-full px-2.5 py-1 text-[13px] leading-tight font-bold whitespace-nowrap ${tons[tom]}`}
    >
      {children}
    </span>
  );
}
