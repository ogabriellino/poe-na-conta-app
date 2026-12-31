import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Contas | Põe na Conta" };

export default async function Contas() {
  await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Contas" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
