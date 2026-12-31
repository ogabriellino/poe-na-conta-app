import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Painel | Põe na Conta" };

export default async function Painel() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Painel" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
