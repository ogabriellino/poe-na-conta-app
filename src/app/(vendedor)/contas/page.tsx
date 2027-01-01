import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { Vazio } from "@/components/ui/estados";
import { exigirUsuario } from "@/features/acesso/queries";
import { obterEventoAtivo } from "@/features/eventos/queries";
import { ListaPessoas } from "@/features/participantes/lista-pessoas";
import { listarPessoas } from "@/features/participantes/queries";

export const metadata: Metadata = { title: "Contas | Põe na Conta" };

export default async function Contas() {
  await exigirUsuario();
  const evento = await obterEventoAtivo();

  return (
    <>
      <Cabecalho titulo="Contas" />
      {evento ? (
        <ListaPessoas
          key={evento.id}
          pessoas={await listarPessoas(evento.id)}
        />
      ) : (
        <main>
          <Vazio>Nenhum evento está ativo. Fale com o admin.</Vazio>
        </main>
      )}
    </>
  );
}
