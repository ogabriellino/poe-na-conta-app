"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BarraBusca } from "@/components/barra-busca";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Gaveta } from "@/components/ui/dialogo";
import { Filtros, Opcoes } from "@/components/ui/escolhas";
import { Vazio } from "@/components/ui/estados";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { Selo } from "@/components/ui/selo";
import { useAcao } from "@/components/ui/use-acao";
import { comEvento } from "@/lib/evento-escolhido";
import { novoId } from "@/lib/id";
import { simplificar } from "@/lib/nomes";
import { formatarTelefone } from "@/lib/telefone";
import { salvarParticipante } from "./actions";
import type { Comanda } from "./planilha";
import { PossivelDuplicado } from "./possivel-duplicado";
import type { Participante } from "./queries";

type Filtro = "todos" | "sem-whatsapp";

export function GerenciarParticipantes({
  evento,
  participantes,
}: {
  evento: { id: string; ativo: boolean };
  participantes: Participante[];
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [aberto, setAberto] = useState<{ pessoa?: Participante } | null>(null);

  const procurado = simplificar(busca);
  const visiveis = participantes.filter(
    (pessoa) =>
      (simplificar(pessoa.nome).includes(procurado) ||
        simplificar(pessoa.familia).includes(procurado)) &&
      (filtro === "todos" || pessoa.cobrancaSemWhatsapp),
  );

  return (
    <>
      <BarraBusca
        rotulo="Buscar por nome ou família"
        dica="Nome ou família"
        busca={busca}
        aoBuscar={setBusca}
        aoCadastrar={() => setAberto({})}
      />
      <main className="grid gap-3 p-4">
        <Filtros
          rotulo="Mostrar"
          valor={filtro}
          aoMudar={setFiltro}
          opcoes={[
            { valor: "todos", nome: "Todos" },
            { valor: "sem-whatsapp", nome: "Sem WhatsApp" },
          ]}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[14.5px] text-texto-suave">
            {visiveis.length === 1
              ? "1 participante"
              : `${visiveis.length} participantes`}
          </span>
          <Link
            href={comEvento("/admin/participantes/importar", evento)}
            className="flex min-h-11 items-center px-2 font-bold text-sobre-secundaria"
          >
            Colar da planilha
          </Link>
        </div>
        {visiveis.length === 0 ? (
          <Vazio>
            {participantes.length === 0
              ? "Ninguém cadastrado ainda. Cole a planilha ou cadastre um por um."
              : "Ninguém encontrado."}
          </Vazio>
        ) : (
          <ul className="divide-y divide-borda overflow-hidden rounded-[18px] bg-superficie">
            {visiveis.map((pessoa) => (
              <li key={pessoa.id}>
                <button
                  type="button"
                  onClick={() => setAberto({ pessoa })}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <span className="grid min-w-0 gap-0.5">
                    <span className="font-bold wrap-anywhere">
                      {pessoa.nome}
                    </span>
                    <span className="text-[14.5px] wrap-anywhere text-texto-suave">
                      {pessoa.igreja} · {pessoa.familia}
                    </span>
                    {pessoa.comanda !== "individual" && (
                      <span className="text-[14.5px] wrap-anywhere text-texto-suave">
                        {pessoa.comanda === "responsavel"
                          ? "Responsável pela família"
                          : `Na comanda de ${pessoa.titular}`}
                      </span>
                    )}
                    {pessoa.cobrancaSemWhatsapp && (
                      <span className="mt-1">
                        <Selo tom="destaque">Sem WhatsApp</Selo>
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
      </main>

      <Gaveta
        aberto={aberto !== null}
        aoMudar={() => setAberto(null)}
        titulo={aberto?.pessoa ? "Editar participante" : "Novo participante"}
      >
        {aberto && (
          <FormularioParticipante
            // Ao escolher um parecido, o formulário recomeça com a pessoa.
            key={aberto.pessoa?.id ?? "novo"}
            eventoId={evento.id}
            pessoa={aberto.pessoa}
            participantes={participantes}
            aoEscolher={(pessoa) => setAberto({ pessoa })}
            aoConcluir={() => setAberto(null)}
          />
        )}
      </Gaveta>
    </>
  );
}

function FormularioParticipante({
  eventoId,
  pessoa,
  participantes,
  aoEscolher,
  aoConcluir,
}: {
  eventoId: string;
  pessoa?: Participante;
  participantes: Participante[];
  aoEscolher: (pessoa: Participante) => void;
  aoConcluir: () => void;
}) {
  const [id] = useState(() => pessoa?.id ?? novoId());
  const [nome, setNome] = useState(pessoa?.nome ?? "");
  const [igreja, setIgreja] = useState(pessoa?.igreja ?? "");
  const [familia, setFamilia] = useState(pessoa?.familia ?? "");
  const [whatsapp, setWhatsapp] = useState(
    pessoa?.whatsapp ? formatarTelefone(pessoa.whatsapp) : "",
  );
  const [comanda, setComanda] = useState<Comanda>(
    pessoa?.comanda ?? "individual",
  );
  const [estado, acao, enviando] = useAcao(
    salvarParticipante,
    pessoa ? "Alterações salvas" : "Participante cadastrado",
    aoConcluir,
  );
  const { campos } = estado;

  const codigo = familia.trim().toUpperCase();
  const responsavel = participantes.find(
    (p) =>
      p.id !== pessoa?.id &&
      p.familia === codigo &&
      p.comanda === "responsavel",
  );

  return (
    <form action={acao} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="evento_id" value={eventoId} />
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
      {!pessoa && (
        <PossivelDuplicado
          nome={nome}
          pessoas={participantes}
          aoEscolher={aoEscolher}
        />
      )}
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
        erro={campos?.whatsapp?.[0]}
        autoComplete="off"
      />
      <Campo
        rotulo="Id da família"
        name="familia"
        value={familia}
        onChange={(e) => setFamilia(e.target.value)}
        ajuda="Use o mesmo id para pessoas da mesma família. Sem família no retiro, deixe vazio: o app cria um."
        erro={campos?.familia?.[0]}
        maxLength={30}
        autoComplete="off"
        autoCapitalize="characters"
      />
      <Opcoes
        rotulo="Comanda"
        name="comanda"
        valor={comanda}
        aoMudar={setComanda}
        opcoes={[
          {
            valor: "individual",
            nome: "Individual",
            ajuda: "Paga a própria conta.",
          },
          {
            valor: "familia",
            nome: "Da família",
            ajuda: responsavel
              ? `${responsavel.nome} paga.`
              : "A família ainda não tem responsável.",
            bloqueada: !responsavel,
          },
          {
            valor: "responsavel",
            nome: "Responsável pela família",
            ajuda: !codigo
              ? "Preencha o id da família."
              : responsavel
                ? `Paga no lugar de ${responsavel.nome}, inclusive o que a família já deve.`
                : "Paga a conta da família.",
            bloqueada: !codigo,
          },
        ]}
      />
      {pessoa && comanda !== pessoa.comanda && (
        <p className="text-[14.5px] text-texto-suave">
          A troca vale para as próximas compras. As já feitas ficam na comanda
          antiga.
        </p>
      )}
      {campos?.comanda && <MensagemErro>{campos.comanda[0]}</MensagemErro>}
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>
        {pessoa ? "Salvar alterações" : "Cadastrar participante"}
      </Botao>
    </form>
  );
}
