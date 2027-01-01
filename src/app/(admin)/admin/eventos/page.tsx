import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";
import { ListaEventos } from "@/features/eventos/lista-eventos";
import { listarEventos } from "@/features/eventos/queries";

export const metadata: Metadata = { title: "Eventos | Põe na Conta" };

export default async function Eventos() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Eventos" voltar="/perfil" />
      <ListaEventos eventos={await listarEventos()} />
    </>
  );
}
