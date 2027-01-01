"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Botao, estiloBotao } from "@/components/ui/botao";
import { Campo, CampoSelecao } from "@/components/ui/campo";
import { Gaveta } from "@/components/ui/dialogo";
import { Interruptor } from "@/components/ui/escolhas";
import { Vazio } from "@/components/ui/estados";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { Selo } from "@/components/ui/selo";
import { useAcao } from "@/components/ui/use-acao";
import { formatarData } from "@/lib/datas";
import { comEvento } from "@/lib/evento-escolhido";
import { novoId } from "@/lib/id";
import { ativarEvento, salvarEvento } from "./actions";
import type { Evento } from "./queries";

export function ListaEventos({ eventos }: { eventos: Evento[] }) {
  const [criando, setCriando] = useState(false);
  const [escolhido, setEscolhido] = useState<Evento | null>(null);

  return (
    <main className="grid gap-4 p-4">
      <Botao type="button" onClick={() => setCriando(true)}>
        Novo evento
      </Botao>
      {eventos.length === 0 && (
        <Vazio>
          Crie o primeiro evento e ative-o para os vendedores trabalharem nele.
        </Vazio>
      )}
      {eventos.length > 0 && (
        <ul className="divide-y divide-borda overflow-hidden rounded-[18px] bg-superficie">
          {eventos.map((evento) => (
            <li key={evento.id}>
              <button
                type="button"
                onClick={() => setEscolhido(evento)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <span className="grid min-w-0 gap-1">
                  <span className="font-bold wrap-anywhere">{evento.nome}</span>
                  <span className="text-[14.5px] text-texto-suave">
                    {formatarData(evento.inicio)} a {formatarData(evento.fim)}
                  </span>
                  {(evento.ativo || evento.teste) && (
                    <span className="flex gap-1.5">
                      {evento.ativo && <Selo tom="bom">Ativo</Selo>}
                      {evento.teste && <Selo tom="destaque">Teste</Selo>}
                    </span>
                  )}
                </span>
                <ChevronRight
                  aria-hidden
                  className="flex-none text-texto-suave"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Gaveta aberto={criando} aoMudar={setCriando} titulo="Novo evento">
        <FormularioEvento
          eventos={eventos}
          aoConcluir={() => setCriando(false)}
        />
      </Gaveta>
      <Gaveta
        aberto={escolhido !== null}
        aoMudar={() => setEscolhido(null)}
        titulo={escolhido?.nome ?? ""}
      >
        {escolhido && (
          <>
            <Atalhos evento={escolhido} aoConcluir={() => setEscolhido(null)} />
            <div className="border-t border-borda pt-4">
              <FormularioEvento
                evento={escolhido}
                aoConcluir={() => setEscolhido(null)}
              />
            </div>
          </>
        )}
      </Gaveta>
    </main>
  );
}

function Atalhos({
  evento,
  aoConcluir,
}: {
  evento: Evento;
  aoConcluir: () => void;
}) {
  const [estado, acao, enviando] = useAcao(
    ativarEvento,
    "Evento ativado",
    aoConcluir,
  );

  return (
    <div className="grid gap-4">
      {!evento.ativo && (
        <form action={acao} className="grid gap-2">
          <input type="hidden" name="id" value={evento.id} />
          <p className="text-[14.5px] text-texto-suave">
            Ao ativar, os vendedores passam a trabalhar neste evento, e o atual
            deixa de ser o ativo. Nada é apagado.
          </p>
          {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
          <Botao ocupado={enviando}>Ativar evento</Botao>
        </form>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href={comEvento("/admin/cardapio", evento)}
          className={estiloBotao("secundario")}
        >
          Produtos
        </Link>
        <Link
          href={comEvento("/admin/participantes", evento)}
          className={estiloBotao("secundario")}
        >
          Participantes
        </Link>
      </div>
    </div>
  );
}

function FormularioEvento({
  evento,
  eventos = [],
  aoConcluir,
}: {
  evento?: Evento;
  /** De onde copiar o cardápio, só na criação. */
  eventos?: Evento[];
  aoConcluir: () => void;
}) {
  const [id] = useState(() => evento?.id ?? novoId());
  const [nome, setNome] = useState(evento?.nome ?? "");
  const [inicio, setInicio] = useState(evento?.inicio ?? "");
  const [fim, setFim] = useState(evento?.fim ?? "");
  const [teste, setTeste] = useState(evento?.teste ?? false);
  const [copiarDe, setCopiarDe] = useState("");
  const [estado, acao, enviando] = useAcao(
    salvarEvento,
    evento ? "Alterações salvas" : "Evento criado",
    aoConcluir,
  );
  const { campos } = estado;

  return (
    <form action={acao} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <Campo
        rotulo="Nome"
        name="nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        erro={campos?.nome?.[0]}
        maxLength={60}
        autoComplete="off"
        required
      />
      <div className="grid grid-cols-2 items-start gap-3">
        <Campo
          rotulo="Início"
          name="inicio"
          type="date"
          value={inicio}
          onChange={(e) => setInicio(e.target.value)}
          erro={campos?.inicio?.[0]}
          required
        />
        <Campo
          rotulo="Fim"
          name="fim"
          type="date"
          value={fim}
          onChange={(e) => setFim(e.target.value)}
          erro={campos?.fim?.[0]}
          required
        />
      </div>
      <Interruptor
        rotulo="Evento de teste"
        ajuda="Para treinar os vendedores, com um aviso em todas as telas."
        name="teste"
        ligado={teste}
        aoMudar={setTeste}
      />
      {campos?.teste && <MensagemErro>{campos.teste[0]}</MensagemErro>}
      {eventos.length > 0 && (
        <CampoSelecao
          rotulo="Copiar o cardápio de"
          name="copiar_de"
          value={copiarDe}
          onChange={(e) => setCopiarDe(e.target.value)}
          ajuda="Produtos esgotados voltam como disponíveis, e os arquivados continuam arquivados."
          erro={campos?.copiar_de?.[0]}
        >
          <option value="">Começar com o cardápio vazio</option>
          {eventos.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.nome}
            </option>
          ))}
        </CampoSelecao>
      )}
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>
        {evento ? "Salvar alterações" : "Criar evento"}
      </Botao>
    </form>
  );
}
