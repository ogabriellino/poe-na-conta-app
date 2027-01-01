import Link from "next/link";
import { estiloBotao } from "@/components/ui/botao";
import { Vazio } from "@/components/ui/estados";

/** Conteúdo das telas do admin que dependem de um evento. */
export function SemEvento() {
  return (
    <main className="grid gap-2 p-4">
      <Vazio>Nenhum evento está ativo. Crie ou ative um para continuar.</Vazio>
      <Link href="/admin/eventos" className={estiloBotao()}>
        Ver eventos
      </Link>
    </main>
  );
}
