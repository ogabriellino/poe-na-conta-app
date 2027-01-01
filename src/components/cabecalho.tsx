import { ArrowLeft, CircleUserRound } from "lucide-react";
import Link from "next/link";
import { obterEventoAtivo, type Evento } from "@/features/eventos/queries";

/**
 * O aviso do evento de teste fica aqui, e não no layout, para ser conferido a
 * cada troca de tela: o layout não roda de novo.
 */
async function AvisoTeste({ daTela }: { daTela?: Evento | null }) {
  const evento = daTela ?? (await obterEventoAtivo());
  if (!evento?.teste) return null;
  return (
    <p className="rounded-full bg-selo px-4 py-1.5 text-center text-[14.5px] font-bold text-sobre-selo">
      Evento de teste: nada aqui vale de verdade
    </p>
  );
}

export function Cabecalho({
  titulo,
  evento,
  voltar,
}: {
  titulo: string;
  /** Nas telas do admin que são de um evento, que pode não ser o ativo. */
  evento?: Evento | null;
  /** Endereço da tela anterior. */
  voltar?: string;
}) {
  return (
    <header className="sticky top-0 z-10 grid grid-cols-1 gap-2 bg-marca px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 text-sobre-marca">
      <div className="flex items-center justify-between gap-3">
        {voltar && (
          <Link
            href={voltar}
            aria-label="Voltar"
            className="-mr-2 -ml-2.5 grid size-11 flex-none place-items-center rounded-full"
          >
            <ArrowLeft aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-titulo text-[23px] leading-tight font-bold">
            {titulo}
          </h1>
          {evento && (
            <p className="truncate text-[14.5px] text-sobre-marca-suave">
              {evento.nome}
              {!evento.ativo && " (não está ativo)"}
            </p>
          )}
        </div>
        <Link
          href="/perfil"
          aria-label="Meu perfil"
          className="grid size-11 flex-none place-items-center rounded-full"
        >
          <CircleUserRound aria-hidden />
        </Link>
      </div>
      <AvisoTeste daTela={evento} />
    </header>
  );
}
