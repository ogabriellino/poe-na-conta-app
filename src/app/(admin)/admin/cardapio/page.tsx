import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";
import { GerenciarCardapio } from "@/features/cardapio/gerenciar-cardapio";
import { lerCardapio } from "@/features/cardapio/queries";
import { escolherEvento } from "@/features/eventos/queries";
import { SemEvento } from "@/features/eventos/sem-evento";

export const metadata: Metadata = { title: "Produtos | Põe na Conta" };

export default async function Cardapio({
  searchParams,
}: PageProps<"/admin/cardapio">) {
  await exigirAdmin();
  const evento = await escolherEvento(searchParams);

  return (
    <>
      <Cabecalho titulo="Produtos" evento={evento} />
      {evento ? (
        <GerenciarCardapio
          key={evento.id}
          eventoId={evento.id}
          {...await lerCardapio(evento.id)}
        />
      ) : (
        <SemEvento />
      )}
    </>
  );
}
