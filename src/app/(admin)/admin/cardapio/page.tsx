import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Produtos | Põe na Conta" };

export default async function Cardapio() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Produtos" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
