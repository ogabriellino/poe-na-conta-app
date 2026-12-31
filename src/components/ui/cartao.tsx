import type { ReactNode } from "react";

export function Cartao({
  titulo,
  children,
}: {
  titulo?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3 rounded-[18px] bg-superficie p-4">
      {titulo && (
        <h2 className="font-titulo text-[19px] font-bold">{titulo}</h2>
      )}
      {children}
    </section>
  );
}
