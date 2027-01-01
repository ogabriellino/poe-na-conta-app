"use client";

import { useState } from "react";
import { BarraBusca } from "@/components/barra-busca";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Gaveta } from "@/components/ui/dialogo";
import { Vazio } from "@/components/ui/estados";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { useAcao } from "@/components/ui/use-acao";
import { novoId } from "@/lib/id";
import { simplificar } from "@/lib/nomes";
import { cadastrarParticipante } from "./actions";
import { PossivelDuplicado } from "./possivel-duplicado";
import type { Pessoa } from "./queries";

/** Tela Contas do vendedor: busca e cadastro na hora. */
export function ListaPessoas({ pessoas }: { pessoas: Pessoa[] }) {
  const [busca, setBusca] = useState("");
  const [cadastrando, setCadastrando] = useState(false);

  const procurado = simplificar(busca);
  const visiveis = pessoas.filter((pessoa) =>
    simplificar(pessoa.nome).includes(procurado),
  );

  return (
    <>
      <BarraBusca
        rotulo="Buscar pelo nome"
        busca={busca}
        aoBuscar={setBusca}
        aoCadastrar={() => setCadastrando(true)}
      />
      <main className="grid gap-3 p-4">
        {visiveis.length === 0 ? (
          <Vazio>
            {pessoas.length === 0
              ? "Ninguém cadastrado ainda."
              : "Ninguém encontrado. Confira o nome ou cadastre a pessoa."}
          </Vazio>
        ) : (
          <ul className="divide-y divide-borda overflow-hidden rounded-[18px] bg-superficie">
            {visiveis.map((pessoa) => (
              <li key={pessoa.id} className="grid gap-0.5 p-4">
                <span className="font-bold wrap-anywhere">{pessoa.nome}</span>
                <span className="text-[14.5px] wrap-anywhere text-texto-suave">
                  {pessoa.igreja}
                  {pessoa.quemPaga && ` · Na comanda de ${pessoa.quemPaga}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Gaveta
        aberto={cadastrando}
        aoMudar={setCadastrando}
        titulo="Novo participante"
        descricao="A pessoa começa com comanda individual. Só o admin pode colocá-la na de outra."
      >
        <FormularioCadastro
          nomeInicial={visiveis.length === 0 ? busca.trim() : ""}
          pessoas={pessoas}
          aoEscolher={(pessoa) => {
            setBusca(pessoa.nome);
            setCadastrando(false);
          }}
          aoConcluir={(nome) => {
            setBusca(nome);
            setCadastrando(false);
          }}
        />
      </Gaveta>
    </>
  );
}

function FormularioCadastro({
  nomeInicial,
  pessoas,
  aoEscolher,
  aoConcluir,
}: {
  nomeInicial: string;
  pessoas: Pessoa[];
  aoEscolher: (pessoa: Pessoa) => void;
  aoConcluir: (nome: string) => void;
}) {
  const [id] = useState(novoId);
  const [nome, setNome] = useState(nomeInicial);
  const [igreja, setIgreja] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [estado, acao, enviando] = useAcao(
    cadastrarParticipante,
    "Participante cadastrado",
    () => aoConcluir(nome.trim()),
  );
  const { campos } = estado;

  return (
    <form action={acao} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <Campo
        rotulo="Nome completo"
        name="nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        erro={campos?.nome?.[0]}
        maxLength={100}
        autoComplete="off"
        required
      />
      <PossivelDuplicado
        nome={nome}
        pessoas={pessoas}
        aoEscolher={aoEscolher}
      />
      <Campo
        rotulo="Igreja"
        name="igreja"
        value={igreja}
        onChange={(e) => setIgreja(e.target.value)}
        erro={campos?.igreja?.[0]}
        maxLength={100}
        autoComplete="off"
        required
      />
      <Campo
        rotulo="WhatsApp (opcional)"
        name="whatsapp"
        type="tel"
        value={whatsapp}
        onChange={(e) => setWhatsapp(e.target.value)}
        placeholder="DDD + número"
        ajuda="Confira antes de salvar: depois, só o admin vê o número."
        erro={campos?.whatsapp?.[0]}
        autoComplete="off"
      />
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>Cadastrar participante</Botao>
    </form>
  );
}
