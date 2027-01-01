"use client";

import { ArrowDown, ArrowUp, Pencil } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { BarraBusca } from "@/components/barra-busca";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { CampoDinheiro } from "@/components/ui/campo-dinheiro";
import { Gaveta } from "@/components/ui/dialogo";
import { Chave, Filtros, Interruptor, Opcoes } from "@/components/ui/escolhas";
import { Vazio } from "@/components/ui/estados";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { useAcao } from "@/components/ui/use-acao";
import { formatarReais } from "@/lib/dinheiro";
import { novoId } from "@/lib/id";
import { simplificar } from "@/lib/nomes";
import {
  arquivarProduto,
  mudarDisponibilidade,
  ordenarCategorias,
  salvarCategoria,
  salvarProduto,
} from "./actions";
import { IconeCategoria, iconePadrao, icones } from "./icones";
import type { Categoria, Produto } from "./queries";

type Props = {
  eventoId: string;
  categorias: Categoria[];
  produtos: Produto[];
};
type Aberta =
  | { tela: "produto"; produto?: Produto }
  | { tela: "categorias" }
  | { tela: "categoria"; categoria?: Categoria };

export function GerenciarCardapio({ eventoId, categorias, produtos }: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [aberta, setAberta] = useState<Aberta | null>(null);
  const fechar = () => setAberta(null);

  const procurado = simplificar(busca);
  const visiveis = produtos.filter(
    (produto) =>
      simplificar(produto.nome).includes(procurado) &&
      (filtro === "arquivados"
        ? !produto.ativo
        : produto.ativo &&
          (filtro === "todos" || produto.categoria_id === filtro)),
  );
  // Na ordem das categorias e, dentro delas, por nome, como vem do banco.
  const emOrdem = categorias.flatMap((categoria) =>
    visiveis
      .filter((produto) => produto.categoria_id === categoria.id)
      .map((produto) => ({ produto, icone: categoria.icone })),
  );

  return (
    <>
      <BarraBusca
        rotulo="Buscar produto"
        busca={busca}
        aoBuscar={setBusca}
        aoCadastrar={() =>
          setAberta({ tela: categorias.length ? "produto" : "categoria" })
        }
      />
      <main className="grid gap-3 p-4">
        {categorias.length === 0 ? (
          <Vazio>
            Comece por uma categoria, como “Lanches”. Depois, cadastre os
            produtos dela.
          </Vazio>
        ) : (
          <>
            <Filtros
              rotulo="Categoria"
              valor={filtro}
              aoMudar={setFiltro}
              opcoes={[
                { valor: "todos", nome: "Todos" },
                ...categorias.map(({ id, nome }) => ({ valor: id, nome })),
                { valor: "arquivados", nome: "Arquivados" },
              ]}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-texto-suave">
                {visiveis.length === 1
                  ? "1 produto"
                  : `${visiveis.length} produtos`}
              </span>
              <button
                type="button"
                onClick={() => setAberta({ tela: "categorias" })}
                className="min-h-11 rounded-[14px] px-2 font-bold text-sobre-secundaria"
              >
                Organizar categorias
              </button>
            </div>
            {emOrdem.length === 0 ? (
              <Vazio>Nenhum produto aqui.</Vazio>
            ) : (
              <ul className="grid gap-2.5">
                {emOrdem.map(({ produto, icone }) => (
                  <ItemProduto
                    key={produto.id}
                    produto={produto}
                    icone={icone}
                    aoAbrir={() => setAberta({ tela: "produto", produto })}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </main>

      <Gaveta
        aberto={aberta?.tela === "produto"}
        aoMudar={fechar}
        titulo={
          aberta?.tela === "produto" && aberta.produto
            ? "Editar produto"
            : "Novo produto"
        }
      >
        {aberta?.tela === "produto" && (
          <FormularioProduto
            eventoId={eventoId}
            categorias={categorias}
            produto={aberta.produto}
            categoriaInicial={
              categorias.some(({ id }) => id === filtro) ? filtro : ""
            }
            aoConcluir={fechar}
          />
        )}
      </Gaveta>
      <Gaveta
        aberto={aberta?.tela === "categorias"}
        aoMudar={fechar}
        titulo="Categorias"
        descricao="A ordem daqui é a ordem na tela de vendas."
      >
        <ListaCategorias
          eventoId={eventoId}
          categorias={categorias}
          aoAbrir={(categoria) => setAberta({ tela: "categoria", categoria })}
        />
      </Gaveta>
      <Gaveta
        aberto={aberta?.tela === "categoria"}
        aoMudar={fechar}
        titulo={
          aberta?.tela === "categoria" && aberta.categoria
            ? "Editar categoria"
            : "Nova categoria"
        }
      >
        {aberta?.tela === "categoria" && (
          <FormularioCategoria
            eventoId={eventoId}
            categoria={aberta.categoria}
            aoConcluir={() =>
              setAberta(categorias.length ? { tela: "categorias" } : null)
            }
          />
        )}
      </Gaveta>
    </>
  );
}

function ItemProduto({
  produto,
  icone,
  aoAbrir,
}: {
  produto: Produto;
  icone: string;
  aoAbrir: () => void;
}) {
  // A chave muda na hora e volta se o banco recusar.
  const [disponivel, setDisponivel] = useOptimistic(produto.disponivel);
  const [erro, setErro] = useState<string>();
  const [, iniciar] = useTransition();

  const alternar = (novo: boolean) =>
    iniciar(async () => {
      setDisponivel(novo);
      const resultado = await mudarDisponibilidade(produto.id, novo);
      setErro(resultado.erro);
    });

  return (
    <li className="grid gap-2 rounded-[18px] bg-superficie p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={aoAbrir}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="grid size-12 flex-none place-items-center rounded-[14px] bg-fundo text-marca">
            <IconeCategoria icone={icone} />
          </span>
          <span className="grid min-w-0 gap-0.5">
            <span className="font-bold wrap-anywhere">{produto.nome}</span>
            <span className="text-texto-suave">
              {formatarReais(produto.preco_centavos)}
            </span>
          </span>
        </button>
        {produto.ativo && (
          <div className="grid w-20 flex-none justify-items-center">
            <Chave
              ligado={disponivel}
              aoMudar={alternar}
              aria-label={`${produto.nome} disponível para venda`}
            />
            <span aria-hidden className="text-[13px] font-semibold">
              {disponivel ? "Disponível" : "Esgotado"}
            </span>
          </div>
        )}
      </div>
      {erro && <MensagemErro>{erro}</MensagemErro>}
    </li>
  );
}

function FormularioProduto({
  eventoId,
  categorias,
  produto,
  categoriaInicial,
  aoConcluir,
}: {
  eventoId: string;
  categorias: Categoria[];
  produto?: Produto;
  categoriaInicial: string;
  aoConcluir: () => void;
}) {
  const [id] = useState(() => produto?.id ?? novoId());
  const [nome, setNome] = useState(produto?.nome ?? "");
  const [categoria, setCategoria] = useState(
    produto?.categoria_id ?? categoriaInicial,
  );
  const [preco, setPreco] = useState<number | null>(
    produto?.preco_centavos ?? null,
  );
  const [disponivel, setDisponivel] = useState(produto?.disponivel ?? true);
  const [estado, acao, enviando] = useAcao(
    salvarProduto,
    produto ? "Alterações salvas" : "Produto cadastrado",
    aoConcluir,
  );
  const mudouPreco = produto && preco !== produto.preco_centavos;

  return (
    <>
      <form action={acao} className="grid gap-4">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="evento_id" value={eventoId} />
        <Campo
          rotulo="Nome"
          name="nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex.: Açaí 700 ml"
          ajuda="Cada tamanho ou sabor é um produto separado."
          erro={estado.campos?.nome?.[0]}
          maxLength={60}
          autoComplete="off"
          required
        />
        <Opcoes
          rotulo="Categoria"
          name="categoria_id"
          valor={categoria}
          aoMudar={setCategoria}
          opcoes={categorias.map((c) => ({ valor: c.id, nome: c.nome }))}
          colunas
        />
        {estado.campos?.categoria_id && (
          <MensagemErro>{estado.campos.categoria_id[0]}</MensagemErro>
        )}
        <CampoDinheiro
          rotulo="Preço"
          name="preco_centavos"
          centavos={preco}
          aoMudar={setPreco}
          ajuda={
            mudouPreco
              ? `Vale para as próximas vendas. As anteriores continuam com ${formatarReais(produto.preco_centavos)}.`
              : undefined
          }
          erro={estado.campos?.preco_centavos?.[0]}
          required
        />
        <Interruptor
          rotulo="Disponível para venda"
          ajuda="Desligue quando esgotar."
          name="disponivel"
          ligado={disponivel}
          aoMudar={setDisponivel}
        />
        {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
        <Botao ocupado={enviando}>
          {produto ? "Salvar alterações" : "Cadastrar produto"}
        </Botao>
      </form>
      {produto && (
        <FormularioArquivar produto={produto} aoConcluir={aoConcluir} />
      )}
    </>
  );
}

function FormularioArquivar({
  produto,
  aoConcluir,
}: {
  produto: Produto;
  aoConcluir: () => void;
}) {
  const [estado, acao, enviando] = useAcao(
    arquivarProduto,
    produto.ativo ? "Produto arquivado" : "Produto reativado",
    aoConcluir,
  );

  return (
    <form action={acao} className="grid gap-3 border-t border-borda pt-4">
      <input type="hidden" name="id" value={produto.id} />
      <input type="hidden" name="arquivar" value={String(produto.ativo)} />
      <p className="text-[14.5px] text-texto-suave">
        {produto.ativo
          ? "Arquivado, o produto sai da venda. As vendas já feitas continuam no app, e você pode reativá-lo depois."
          : "Este produto está arquivado e não aparece na venda."}
      </p>
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao
        variante={produto.ativo ? "perigo" : "secundario"}
        ocupado={enviando}
      >
        {produto.ativo ? "Arquivar produto" : "Reativar produto"}
      </Botao>
    </form>
  );
}

function ListaCategorias({
  eventoId,
  categorias,
  aoAbrir,
}: {
  eventoId: string;
  categorias: Categoria[];
  aoAbrir: (categoria?: Categoria) => void;
}) {
  const [lista, setLista] = useOptimistic(categorias);
  const [erro, setErro] = useState<string>();
  const [movendo, iniciar] = useTransition();

  const mover = (de: number, para: number) =>
    iniciar(async () => {
      const nova = [...lista];
      nova.splice(para, 0, ...nova.splice(de, 1));
      setLista(nova);
      const resultado = await ordenarCategorias(
        eventoId,
        nova.map(({ id }) => id),
      );
      setErro(resultado.erro);
    });

  return (
    <div className="grid gap-4">
      <ul className="divide-y divide-borda">
        {lista.map((categoria, i) => (
          <li key={categoria.id} className="flex items-center gap-1 py-1.5">
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <IconeCategoria icone={categoria.icone} />
              <span className="font-semibold wrap-anywhere">
                {categoria.nome}
              </span>
            </span>
            <BotaoIcone
              rotulo={`Subir ${categoria.nome}`}
              disabled={movendo || i === 0}
              onClick={() => mover(i, i - 1)}
            >
              <ArrowUp aria-hidden size={20} />
            </BotaoIcone>
            <BotaoIcone
              rotulo={`Descer ${categoria.nome}`}
              disabled={movendo || i === lista.length - 1}
              onClick={() => mover(i, i + 1)}
            >
              <ArrowDown aria-hidden size={20} />
            </BotaoIcone>
            <BotaoIcone
              rotulo={`Editar ${categoria.nome}`}
              onClick={() => aoAbrir(categoria)}
            >
              <Pencil aria-hidden size={19} />
            </BotaoIcone>
          </li>
        ))}
      </ul>
      {erro && <MensagemErro>{erro}</MensagemErro>}
      <Botao type="button" variante="secundario" onClick={() => aoAbrir()}>
        Nova categoria
      </Botao>
    </div>
  );
}

function BotaoIcone({
  rotulo,
  ...props
}: Omit<React.ComponentProps<"button">, "className"> & { rotulo: string }) {
  return (
    <button
      {...props}
      type="button"
      aria-label={rotulo}
      className="grid size-11 flex-none place-items-center rounded-full disabled:opacity-30"
    />
  );
}

function FormularioCategoria({
  eventoId,
  categoria,
  aoConcluir,
}: {
  eventoId: string;
  categoria?: Categoria;
  aoConcluir: () => void;
}) {
  const [id] = useState(() => categoria?.id ?? novoId());
  const [nome, setNome] = useState(categoria?.nome ?? "");
  const [icone, setIcone] = useState(categoria?.icone ?? iconePadrao);
  const [estado, acao, enviando] = useAcao(
    salvarCategoria,
    categoria ? "Alterações salvas" : "Categoria criada",
    aoConcluir,
  );

  return (
    <form action={acao} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="evento_id" value={eventoId} />
      <Campo
        rotulo="Nome"
        name="nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Ex.: Lanches"
        erro={estado.campos?.nome?.[0]}
        maxLength={60}
        autoComplete="off"
        required
      />
      <Opcoes
        rotulo="Ícone"
        name="icone"
        valor={icone}
        aoMudar={setIcone}
        opcoes={Object.entries(icones).map(([valor, { nome, Icone }]) => ({
          valor,
          nome: (
            <>
              <Icone aria-hidden />
              <span className="sr-only">{nome}</span>
            </>
          ),
        }))}
        colunas
      />
      {estado.campos?.icone && (
        <MensagemErro>{estado.campos.icone[0]}</MensagemErro>
      )}
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>
        {categoria ? "Salvar alterações" : "Criar categoria"}
      </Botao>
    </form>
  );
}
