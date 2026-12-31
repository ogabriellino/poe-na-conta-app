import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Produtos | Põe na Conta" };

export default async function Cardapio() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Produtos" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
