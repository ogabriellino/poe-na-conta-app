import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Participantes | Põe na Conta" };

export default async function Participantes() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Participantes" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
