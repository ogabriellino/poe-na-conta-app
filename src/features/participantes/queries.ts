import "server-only";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import type { Comanda } from "./planilha";

/** Para o admin: com família, telefone e a comanda de cada um. */
export async function listarParticipantes(eventoId: string) {
  const supabase = await criarClienteServidor();
  const [pessoas, comandas] = await Promise.all([
    supabase
      .from("participantes")
      .select(
        "id, nome, igreja, comanda_id, familias(codigo), contatos(whatsapp)",
      )
      .eq("evento_id", eventoId),
    supabase
      .from("comandas")
      .select("id, titular_id, familia_id")
      .eq("evento_id", eventoId),
  ]);
  const error = pessoas.error ?? comandas.error;
  if (error) throw new Error(`Falha ao ler os participantes: ${error.code}`);

  const porId = new Map(pessoas.data!.map((p) => [p.id, p]));
  const porComanda = new Map(comandas.data!.map((c) => [c.id, c]));
  return pessoas
    .data!.map((pessoa) => {
      const comanda = porComanda.get(pessoa.comanda_id);
      const titular = porId.get(comanda?.titular_id ?? "");
      const tipo: Comanda = !comanda?.familia_id
        ? "individual"
        : comanda.titular_id === pessoa.id
          ? "responsavel"
          : "familia";
      return {
        id: pessoa.id,
        nome: pessoa.nome,
        igreja: pessoa.igreja,
        familia: pessoa.familias?.codigo ?? "",
        whatsapp: pessoa.contatos?.whatsapp ?? null,
        comanda: tipo,
        titular: titular?.nome ?? "",
        /** A cobrança vai para o titular, não para cada membro. */
        cobrancaSemWhatsapp: !titular?.contatos,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export type Participante = Awaited<
  ReturnType<typeof listarParticipantes>
>[number];

/** Para o vendedor: sem telefone nem família, só quem paga. */
export async function listarPessoas(eventoId: string) {
  const supabase = await criarClienteServidor();
  const [pessoas, comandas] = await Promise.all([
    supabase
      .from("participantes")
      .select("id, nome, igreja, comanda_id")
      .eq("evento_id", eventoId),
    supabase
      .from("comandas")
      .select("id, titular_id")
      .eq("evento_id", eventoId),
  ]);
  const error = pessoas.error ?? comandas.error;
  if (error) throw new Error(`Falha ao ler os participantes: ${error.code}`);

  const nomes = new Map(pessoas.data!.map((p) => [p.id, p.nome]));
  const titulares = new Map(comandas.data!.map((c) => [c.id, c.titular_id]));
  return pessoas
    .data!.map(({ id, nome, igreja, comanda_id }) => {
      const titular = titulares.get(comanda_id);
      return {
        id,
        nome,
        igreja,
        /** Nulo quando a própria pessoa paga. */
        quemPaga:
          titular && titular !== id ? (nomes.get(titular) ?? null) : null,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export type Pessoa = Awaited<ReturnType<typeof listarPessoas>>[number];
