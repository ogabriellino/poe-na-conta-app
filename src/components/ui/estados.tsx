import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Blocos no lugar do conteúdo enquanto ele chega. */
export function Carregando() {
  return (
    <div
      role="status"
      className="grid animate-pulse gap-3 p-4 motion-reduce:animate-none"
    >
      <span className="sr-only">Carregando...</span>
      {[0, 1, 2].map((bloco) => (
        <div key={bloco} className="h-24 rounded-[18px] bg-borda" />
      ))}
    </div>
  );
}

/** Lista sem nada. Diga o que fazer, não só que está vazia. */
export function Vazio({ children }: { children: ReactNode }) {
  return <p className="px-4 py-8 text-center text-texto-suave">{children}</p>;
}

export function Falha({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-sm justify-items-center gap-4 px-4 py-12 text-center">
      <CircleAlert aria-hidden size={40} className="text-erro" />
      <h1 className="font-titulo text-[22.5px] font-bold">{titulo}</h1>
      {children}
    </div>
  );
}
