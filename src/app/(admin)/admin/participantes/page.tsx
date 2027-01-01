import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";
import { escolherEvento } from "@/features/eventos/queries";
import { SemEvento } from "@/features/eventos/sem-evento";
import { GerenciarParticipantes } from "@/features/participantes/gerenciar-participantes";
import { listarParticipantes } from "@/features/participantes/queries";

export const metadata: Metadata = { title: "Participantes | Põe na Conta" };

export default async function Participantes({
  searchParams,
}: PageProps<"/admin/participantes">) {
  await exigirAdmin();
  const evento = await escolherEvento(searchParams);

  return (
    <>
      <Cabecalho titulo="Participantes" evento={evento} />
      {evento ? (
        <GerenciarParticipantes
          key={evento.id}
          evento={evento}
          participantes={await listarParticipantes(evento.id)}
        />
      ) : (
        <SemEvento />
      )}
    </>
  );
}
