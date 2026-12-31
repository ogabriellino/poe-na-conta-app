import { CircleUserRound } from "lucide-react";
import Link from "next/link";

export function Cabecalho({ titulo }: { titulo: string }) {
  return (
    <header className="flex items-center justify-between gap-3 bg-marca px-4 pt-[max(1.125rem,env(safe-area-inset-top))] pb-4 text-sobre-marca">
      <h1 className="font-titulo text-[26px] leading-tight font-bold">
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
