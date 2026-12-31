import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Nova venda | Põe na Conta" };

export default async function Vender() {
  await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Nova venda" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
