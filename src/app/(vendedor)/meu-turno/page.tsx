import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Meu turno | Põe na Conta" };

export default async function MeuTurno() {
  await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Meu turno" />
      <main className="p-4">Em construção.</main>
    </>
  );
}
