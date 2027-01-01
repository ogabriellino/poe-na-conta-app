import { CircleUserRound } from "lucide-react";
import Link from "next/link";

/** Espaço do cabeçalho enquanto a tela carrega ou quando ela falha. */
export function CabecalhoVazio() {
  return (
    <div
      aria-hidden
      className="bg-marca pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5"
    >
      <div className="h-11" />
    </div>
  );
}

export function Cabecalho({ titulo }: { titulo: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-marca px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 text-sobre-marca">
      <h1 className="font-titulo text-[23px] leading-tight font-bold">
        {titulo}
      </h1>
      <Link
        href="/perfil"
        aria-label="Meu perfil"
        className="grid size-11 flex-none place-items-center rounded-full"
      >
        <CircleUserRound aria-hidden />
      </Link>
    </header>
  );
}
