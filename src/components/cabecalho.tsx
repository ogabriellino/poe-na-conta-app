import { CircleUserRound } from "lucide-react";
import Link from "next/link";

export function Cabecalho({ titulo }: { titulo: string }) {
  return (
    <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <Link
        href="/perfil"
        aria-label="Meu perfil"
        className="grid size-11 place-items-center"
      >
        <CircleUserRound aria-hidden />
      </Link>
    </header>
  );
}
