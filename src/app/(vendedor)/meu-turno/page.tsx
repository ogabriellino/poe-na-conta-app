import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Meu turno | Põe na Conta" };

export default async function MeuTurno() {
  await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Meu turno" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
