import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Painel | Põe na Conta" };

export default async function Painel() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Painel" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
