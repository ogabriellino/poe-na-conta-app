import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirAdmin } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Participantes | Põe na Conta" };

export default async function Participantes() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Participantes" />
      <main>
        <Vazio>Em construção.</Vazio>
      </main>
    </>
  );
}
