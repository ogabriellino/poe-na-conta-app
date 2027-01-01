import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Contas | Põe na Conta" };

export default async function Contas() {
  await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Contas" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
