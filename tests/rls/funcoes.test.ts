import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  criarCliente,
  criarConta,
  entrar,
  limpar,
  marca,
  servico,
  sql,
  suspenderEventoAtivo,
} from "./banco";

// Funções de gravação de eventos, cardápio e participantes, chamadas pela API
// com contas reais.

let admin: SupabaseClient;
let vendedor: SupabaseClient;
let desativado: SupabaseClient;
let adminId: string;
const evento = randomUUID();

const novoEvento = (id: string, nome: string, extra = {}) =>
  admin.rpc("salvar_evento", {
    p_id: id,
    p_nome: `${marca} ${nome}`,
    p_inicio: "2027-02-05",
    p_fim: "2027-02-09",
    p_teste: true,
    ...extra,
  });

const pessoa = (id: string, nome: string, comanda: string, extra = {}) =>
  admin.rpc("salvar_participante", {
    p_id: id,
    p_evento_id: evento,
    p_nome: nome,
    p_igreja: "Igreja Teste",
    p_comanda: comanda,
    ...extra,
  });

/** Lê pela API, com a conta do admin: a CLI leva segundos por consulta. */
async function participantes(de = evento) {
  const ler = async (tabela: string, colunas: string) => {
    const { data, error } = await admin.from(tabela).select(colunas);
    if (error) throw error;
    return data as unknown as Record<string, string | null>[];
  };
  const [pessoas, familias, comandas, contatos] = await Promise.all([
    ler("participantes", "id, evento_id, nome, familia_id, comanda_id"),
    ler("familias", "id, codigo"),
    ler("comandas", "id, titular_id, familia_id"),
    ler("contatos", "participante_id, whatsapp"),
  ]);
  return pessoas
    .filter((p) => p.evento_id === de)
    .map((p) => {
      const comanda = comandas.find((c) => c.id === p.comanda_id)!;
      return {
        nome: p.nome!,
        familia: familias.find((f) => f.id === p.familia_id)!.codigo,
        titular: pessoas.find((t) => t.id === comanda.titular_id)!.nome,
        comanda: comanda.id,
        da_familia: comanda.familia_id !== null,
        whatsapp:
          contatos.find((c) => c.participante_id === p.id)?.whatsapp ?? null,
      };
    })
    .sort((x, y) => x.nome.localeCompare(y.nome));
}
const achar = async (nome: string) =>
  (await participantes()).find((p) => p.nome === nome)!;

beforeAll(async () => {
  limpar();
  suspenderEventoAtivo();
  const contas = await Promise.all([
    criarConta("admin"),
    criarConta("vendedor"),
    criarConta("desativado"),
  ]);
  adminId = contas[0].id;
  admin = await entrar(contas[0]);
  vendedor = await entrar(contas[1]);
  desativado = await entrar(contas[2]);
  const { error } = await servico
    .from("perfis")
    .update({ ativo: false })
    .eq("id", contas[2].id);
  if (error) throw error;

  expect((await novoEvento(evento, "principal")).error).toBeNull();
  expect((await admin.rpc("ativar_evento", { p_id: evento })).error).toBeNull();
});

afterAll(() => limpar());

describe("quem pode chamar", () => {
  const id = randomUUID();
  const soAdmin: [string, Record<string, unknown>][] = [
    [
      "salvar_evento",
      {
        p_id: id,
        p_nome: `${marca} x`,
        p_inicio: "2027-01-01",
        p_fim: "2027-01-01",
        p_teste: true,
      },
    ],
    ["ativar_evento", { p_id: evento }],
    [
      "salvar_categoria",
      { p_id: id, p_evento_id: evento, p_nome: "x", p_icone: "x" },
    ],
    ["ordenar_categorias", { p_evento_id: evento, p_ids: [] }],
    [
      "salvar_produto",
      {
        p_id: id,
        p_evento_id: evento,
        p_categoria_id: id,
        p_nome: "x",
        p_preco_centavos: 1,
        p_disponivel: true,
      },
    ],
    ["arquivar_produto", { p_id: id, p_arquivar: true }],
    [
      "salvar_participante",
      {
        p_id: id,
        p_evento_id: evento,
        p_nome: "x",
        p_igreja: "x",
        p_comanda: "individual",
      },
    ],
    ["importar_participantes", { p_evento_id: evento, p_linhas: [] }],
  ];
  const dosDois: typeof soAdmin = [
    ["mudar_disponibilidade", { p_id: id, p_disponivel: true }],
    ["cadastrar_participante", { p_id: id, p_nome: "x", p_igreja: "x" }],
  ];

  it("as listas acima têm todas as funções da API", () => {
    const banco = sql(`
      select p.proname from pg_proc p
      where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
        and has_function_privilege('authenticated', p.oid, 'execute')
        and p.prorettype <> 'event_trigger'::regtype`);
    expect(banco.map((f) => f.proname).sort()).toEqual(
      [...soAdmin, ...dosDois].map(([nome]) => nome).sort(),
    );
  });

  it.each(soAdmin)("o vendedor é recusado em %s", async (nome, dados) => {
    const { error } = await vendedor.rpc(nome, dados);
    expect(error?.code).toBe("42501");
  });

  it.each([...soAdmin, ...dosDois])(
    "anônimo e desativado são recusados em %s",
    async (nome, dados) => {
      for (const cliente of [criarCliente(), desativado]) {
        const { error } = await cliente.rpc(nome, dados);
        expect(error?.code).toBe("42501");
      }
    },
  );
});

describe("eventos", () => {
  it("troca o evento ativo, mas não com um turno aberto", async () => {
    const outro = randomUUID();
    await novoEvento(outro, "outro");
    expect(
      (await admin.rpc("ativar_evento", { p_id: outro })).error,
    ).toBeNull();
    const ativos = () =>
      sql("select id from public.eventos where ativo").map((e) => e.id);
    expect(ativos()).toEqual([outro]);

    sql(`insert into public.turnos (operacao_id, evento_id, numero, vendedor_id, troco_inicial_centavos)
      values (gen_random_uuid(), '${outro}', 1, '${adminId}', 0)`);
    const recusa = await admin.rpc("ativar_evento", { p_id: evento });
    expect(recusa.error?.message).toContain("turno aberto");
    const teste = await novoEvento(outro, "outro", { p_teste: false });
    expect(teste.error?.hint).toBe("teste");
    expect(ativos()).toEqual([outro]);

    sql(`update public.turnos set fechado_em = now(), fechado_por = '${adminId}',
      esperado_centavos = 0, contado_centavos = 0 where evento_id = '${outro}'`);
    expect(
      (await admin.rpc("ativar_evento", { p_id: evento })).error,
    ).toBeNull();
    expect(ativos()).toEqual([evento]);
  });

  it("recusa o fim antes do início", async () => {
    const { error } = await novoEvento(randomUUID(), "datas", {
      p_fim: "2027-02-01",
    });
    expect(error?.hint).toBe("fim");
  });
});

describe("cardápio", () => {
  const [lanches, bebidas] = [randomUUID(), randomUUID()];
  const [pizza, suco] = [randomUUID(), randomUUID()];
  const produto = (id: string, categoria: string, nome: string, extra = {}) =>
    admin.rpc("salvar_produto", {
      p_id: id,
      p_evento_id: evento,
      p_categoria_id: categoria,
      p_nome: nome,
      p_preco_centavos: 800,
      p_disponivel: true,
      ...extra,
    });

  beforeAll(async () => {
    for (const [id, nome] of [
      [lanches, "Lanches"],
      [bebidas, "Bebidas"],
    ]) {
      const { error } = await admin.rpc("salvar_categoria", {
        p_id: id,
        p_evento_id: evento,
        p_nome: nome,
        p_icone: "pizza",
      });
      expect(error).toBeNull();
    }
    expect((await produto(pizza, lanches, "Mini pizza")).error).toBeNull();
    expect((await produto(suco, bebidas, "Suco")).error).toBeNull();
  });

  it("repetir a criação não duplica, e nomes iguais são recusados", async () => {
    expect((await produto(pizza, lanches, "Mini pizza")).error).toBeNull();
    const igual = await produto(randomUUID(), lanches, "MINI PIZZA");
    expect(igual.error?.hint).toBe("nome");
    expect(
      sql(`select id from public.produtos where evento_id = '${evento}'`),
    ).toHaveLength(2);
  });

  it("muda a ordem das categorias, só com a lista completa", async () => {
    const ordenar = (ids: string[]) =>
      admin.rpc("ordenar_categorias", { p_evento_id: evento, p_ids: ids });
    expect((await ordenar([bebidas])).error?.code).toBe("P0001");
    expect((await ordenar([bebidas, lanches])).error).toBeNull();
    const { data } = await admin
      .from("categorias")
      .select("id")
      .eq("evento_id", evento)
      .order("ordem");
    expect(data?.map((c) => c.id)).toEqual([bebidas, lanches]);
  });

  it("o vendedor marca esgotado, só no evento ativo", async () => {
    const marcar = (id: string) =>
      vendedor.rpc("mudar_disponibilidade", { p_id: id, p_disponivel: false });
    expect((await marcar(suco)).error).toBeNull();

    const alheio = randomUUID();
    await novoEvento(alheio, "inativo", { p_copiar_de: evento });
    const [copia] = sql(
      `select id from public.produtos where evento_id = '${alheio}' limit 1`,
    );
    expect((await marcar(String(copia.id))).error?.code).toBe("P0001");
  });

  it("copia o cardápio: arquivados continuam, esgotados voltam", async () => {
    await admin.rpc("arquivar_produto", { p_id: pizza, p_arquivar: true });
    const copia = randomUUID();
    const { error } = await novoEvento(copia, "cópia", { p_copiar_de: evento });
    expect(error).toBeNull();
    expect(
      sql(`select p.nome, c.nome as categoria, p.ativo, p.disponivel, p.preco_centavos
        from public.produtos p join public.categorias c on c.id = p.categoria_id
        where p.evento_id = '${copia}' and c.evento_id = '${copia}' order by p.nome`),
    ).toEqual([
      {
        nome: "Mini pizza",
        categoria: "Lanches",
        ativo: false,
        disponivel: true,
        preco_centavos: 800,
      },
      {
        nome: "Suco",
        categoria: "Bebidas",
        ativo: true,
        disponivel: true,
        preco_centavos: 800,
      },
    ]);
  });
});

describe("participantes", () => {
  it("o vendedor cadastra com família própria e não altera depois", async () => {
    const id = randomUUID();
    const cadastrar = (nome: string) =>
      vendedor.rpc("cadastrar_participante", {
        p_id: id,
        p_nome: nome,
        p_igreja: "Igreja Teste",
        p_whatsapp: "5511900000001",
      });
    expect((await cadastrar("Na Hora")).error).toBeNull();
    expect((await cadastrar("Outro Nome")).error).toBeNull();
    expect(await achar("Outro Nome")).toBeUndefined();
    expect(await achar("Na Hora")).toMatchObject({
      familia: "AUTO-001",
      titular: "Na Hora",
      da_familia: false,
      whatsapp: "5511900000001",
    });
    const contatos = await vendedor.from("contatos").select("*");
    expect(contatos.data).toEqual([]);
  });

  it("define e troca o responsável, sem deixar a família órfã", async () => {
    const [mae, filho] = [randomUUID(), randomUUID()];
    const familia = { p_familia: "r1" };
    const cedo = await pessoa(filho, "Filho", "familia", familia);
    expect(cedo.error?.message).toContain("R1 ainda não tem responsável");

    await pessoa(mae, "Mãe", "responsavel", familia);
    await pessoa(filho, "Filho", "familia", familia);
    expect(await achar("Filho")).toMatchObject({
      familia: "R1",
      titular: "Mãe",
    });

    const saida = await pessoa(mae, "Mãe", "individual", familia);
    expect(saida.error?.hint).toBe("comanda");

    const comanda = (await achar("Filho")).comanda;
    await pessoa(filho, "Filho", "responsavel", familia);
    expect(await achar("Mãe")).toMatchObject({ comanda, titular: "Filho" });
    expect((await pessoa(mae, "Mãe", "individual", familia)).error).toBeNull();
    expect(await achar("Mãe")).toMatchObject({
      titular: "Mãe",
      da_familia: false,
    });
    expect((await achar("Filho")).comanda).toBe(comanda);
  });

  it("quem sai sozinho da família leva a própria comanda", async () => {
    const [antigo, novo] = [randomUUID(), randomUUID()];
    await pessoa(antigo, "Antigo", "responsavel", { p_familia: "S1" });
    const { comanda } = await achar("Antigo");
    await pessoa(antigo, "Antigo", "individual", { p_familia: "S2" });
    await pessoa(novo, "Novo", "responsavel", { p_familia: "S1" });
    expect(await achar("Antigo")).toMatchObject({ comanda, titular: "Antigo" });
    expect((await achar("Novo")).comanda).not.toBe(comanda);
  });

  it("sem WhatsApp, apaga o que havia", async () => {
    const id = randomUUID();
    await pessoa(id, "Zap", "individual", { p_whatsapp: "5511900000002" });
    expect((await achar("Zap")).whatsapp).toBe("5511900000002");
    await pessoa(id, "Zap", "individual");
    expect((await achar("Zap")).whatsapp).toBeNull();
    const errado = await pessoa(id, "Zap", "individual", { p_whatsapp: "11" });
    expect(errado.error?.hint).toBe("whatsapp");
  });
});

describe("importação", () => {
  const destino = randomUUID();
  const importar = (linhas: unknown[]) =>
    admin.rpc("importar_participantes", {
      p_evento_id: destino,
      p_linhas: linhas,
    });
  beforeAll(async () => {
    expect((await novoEvento(destino, "importação")).error).toBeNull();
  });

  // 20 famílias de 4, com o responsável por último, e 20 pessoas sem família.
  const linhas = Array.from({ length: 100 }, (_, i) => {
    const familia = i < 80 ? `F${Math.floor(i / 4) + 1}` : null;
    const posicao = i % 4;
    return {
      id: randomUUID(),
      nome: `Pessoa ${String(i).padStart(3, "0")}`,
      igreja: "Igreja Teste",
      familia,
      whatsapp: i % 2 ? `55119${String(i).padStart(8, "0")}` : null,
      comanda: !familia
        ? "individual"
        : posicao === 3
          ? "responsavel"
          : posicao === 0
            ? "individual"
            : "familia",
    };
  });

  it("um erro desfaz a importação inteira", async () => {
    const { error } = await importar([
      ...linhas.slice(0, 8),
      { ...linhas[8], igreja: "" },
    ]);
    expect(error?.code).toBe("P0001");
    expect(await participantes(destino)).toEqual([]);
  });

  it("recusa dois responsáveis na mesma família", async () => {
    const { error } = await importar([
      { ...linhas[3], familia: "f1" },
      { ...linhas[2], familia: "F1", comanda: "responsavel" },
    ]);
    expect(error?.message).toContain("mais de um responsável");
  });

  it("importa 100 pessoas com famílias e comandas corretas", async () => {
    expect((await importar(linhas)).error).toBeNull();
    // Repetir a mesma importação não duplica ninguém.
    expect((await importar(linhas)).error).toBeNull();
    const salvos = await participantes(destino);
    expect(salvos).toHaveLength(100);
    salvos.forEach((salvo, i) => {
      const linha = linhas[i];
      expect(salvo.nome).toBe(linha.nome);
      expect(salvo.whatsapp).toBe(linha.whatsapp);
      if (linha.familia) expect(salvo.familia).toBe(linha.familia);
      else expect(salvo.familia).toMatch(/^AUTO-\d{3}$/);
      const responsavel = linhas[Math.floor(i / 4) * 4 + 3].nome;
      expect(salvo.titular).toBe(
        linha.comanda === "individual" ? linha.nome : responsavel,
      );
      expect(salvo.da_familia).toBe(linha.comanda !== "individual");
    });
  });
});
