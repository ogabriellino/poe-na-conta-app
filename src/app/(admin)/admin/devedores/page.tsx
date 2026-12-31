import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Cobrança | Põe na Conta" };

export default async function Devedores() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Cobrança" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
