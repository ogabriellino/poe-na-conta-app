import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";
import { escolherEvento } from "@/features/eventos/queries";
import { SemEvento } from "@/features/eventos/sem-evento";
import { ImportarParticipantes } from "@/features/participantes/importar-participantes";
import { listarParticipantes } from "@/features/participantes/queries";
import { comEvento } from "@/lib/evento-escolhido";

export const metadata: Metadata = { title: "Colar da planilha | Põe na Conta" };

export default async function Importar({
  searchParams,
}: PageProps<"/admin/participantes/importar">) {
  await exigirAdmin();
  const evento = await escolherEvento(searchParams);
  const voltar = evento
    ? comEvento("/admin/participantes", evento)
    : "/admin/participantes";

  return (
    <>
      <Cabecalho titulo="Colar da planilha" evento={evento} voltar={voltar} />
      {evento ? (
        <ImportarParticipantes
          key={evento.id}
          eventoId={evento.id}
          cadastrados={(await listarParticipantes(evento.id)).map(
            ({ nome, familia, comanda }) => ({
              nome,
              familia,
              responsavel: comanda === "responsavel",
            }),
          )}
          voltar={voltar}
        />
      ) : (
        <SemEvento />
      )}
    </>
  );
}
