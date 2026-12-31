import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  criarCliente,
  criarConta,
  entrar,
  limpar,
  semear,
  servico,
  sql,
  type Conta,
} from "./banco";

// Acessa a API do Supabase direto, como faria alguém com a própria conta e sem
// passar pelo app.

const tabelas: Record<string, string> = {
  perfis: "id",
  eventos: "id",
  configuracoes_pix: "id",
  categorias: "id",
  produtos: "id",
  familias: "id",
  comandas: "id",
  participantes: "id",
  contatos: "participante_id",
  turnos: "id",
  retiradas: "id",
  vendas: "id",
  itens_venda: "id",
  pagamentos: "id",
  devolucoes: "id",
  contatos_devolucao: "devolucao_id",
  cobrancas: "id",
  backups: "id",
};
const nomes = Object.keys(tabelas);
const papeis = ["vendedor", "admin", "desativado", "anonimo"] as const;

let contas: Record<"vendedor" | "outro" | "admin" | "desativado", Conta>;
let clientes: Record<(typeof papeis)[number], SupabaseClient>;
let dados: ReturnType<typeof semear>;

async function ler(cliente: SupabaseClient, tabela: string) {
  const { data, error } = await cliente.from(tabela).select("*");
  return { linhas: (data ?? []) as Record<string, unknown>[], error };
}

const ordenar = (valores: unknown[]) => valores.map(String).sort();

beforeAll(async () => {
  limpar();
  const [{ ativos }] = sql(
    "select count(*)::int as ativos from public.eventos where ativo",
  );
  if (ativos !== 0) {
    throw new Error(
      "Há um evento ativo no banco de desenvolvimento, e só pode haver um. Desative-o antes de rodar este teste.",
    );
  }

  const [vendedor, outro, admin, desativado] = await Promise.all([
    criarConta("vendedor"),
    criarConta("outro"),
    criarConta("admin"),
    criarConta("desativado"),
  ]);
  contas = { vendedor, outro, admin, desativado };
  dados = semear(vendedor, outro, admin);
  clientes = {
    vendedor: await entrar(vendedor),
    admin: await entrar(admin),
    // Entra enquanto ativo: a sessão continua válida depois de desativar.
    desativado: await entrar(desativado),
    anonimo: criarCliente(),
  };
  expect((await ler(clientes.desativado, "perfis")).linhas).toHaveLength(1);
  const { error } = await servico
    .from("perfis")
    .update({ ativo: false })
    .eq("id", desativado.id);
  if (error) throw error;
});

afterAll(() => limpar());

it("a lista acima tem todas as tabelas do banco", () => {
  const banco = sql(
    "select tablename from pg_tables where schemaname = 'public'",
  );
  expect(ordenar(nomes)).toEqual(ordenar(banco.map((t) => t.tablename)));
});

describe("leitura", () => {
  it("o admin lê todas as tabelas, dos dois eventos", async () => {
    const { meu, alheio, antigo, avulso } = dados;
    const todos = [meu, alheio, antigo];
    const esperado: Record<string, string[]> = {
      perfis: Object.values(contas).map((conta) => conta.id),
      eventos: [meu.evento, antigo.evento],
      configuracoes_pix: ["true"],
      categorias: todos.map((x) => x.categoria),
      produtos: todos.map((x) => x.produto),
      familias: todos.map((x) => x.familia),
      comandas: todos.map((x) => x.comanda),
      participantes: todos.map((x) => x.participante),
      contatos: todos.map((x) => x.participante),
      turnos: todos.map((x) => x.turno),
      retiradas: todos.map((x) => x.retirada),
      vendas: [...todos.map((x) => x.venda), avulso.vendaPix],
      itens_venda: todos.map((x) => x.item),
      pagamentos: [...todos.map((x) => x.pagamento), avulso.pagamento],
      devolucoes: [...todos.map((x) => x.devolucao), avulso.devolucao],
      contatos_devolucao: [avulso.devolucao],
      cobrancas: todos.map((x) => x.cobranca),
      backups: [avulso.backup],
    };
    for (const tabela of nomes) {
      const { linhas, error } = await ler(clientes.admin, tabela);
      expect(error, tabela).toBeNull();
      const lidos = linhas.map((linha) => String(linha[tabelas[tabela]]));
      expect(lidos, tabela).toEqual(expect.arrayContaining(esperado[tabela]));
    }
  });

  it("o vendedor lê só o próprio turno e o cadastro do evento ativo", async () => {
    const { meu, alheio, avulso } = dados;
    const esperado: Record<string, string[]> = {
      perfis: [contas.vendedor.id],
      eventos: [meu.evento],
      configuracoes_pix: ["true"],
      categorias: [meu.categoria, alheio.categoria],
      produtos: [meu.produto, alheio.produto],
      comandas: [meu.comanda, alheio.comanda],
      participantes: [meu.participante, alheio.participante],
      turnos: [meu.turno],
      retiradas: [meu.retirada],
      vendas: [meu.venda, avulso.vendaPix],
      itens_venda: [meu.item],
      pagamentos: [meu.pagamento],
      devolucoes: [meu.devolucao],
      // Só do admin
      familias: [],
      contatos: [],
      contatos_devolucao: [],
      cobrancas: [],
      backups: [],
    };
    for (const tabela of nomes) {
      const { linhas, error } = await ler(clientes.vendedor, tabela);
      expect(error, tabela).toBeNull();
      const lidos = linhas.map((linha) => linha[tabelas[tabela]]);
      expect(ordenar(lidos), tabela).toEqual(ordenar(esperado[tabela]));
    }
  });

  it("o vendedor não alcança telefones por tabelas ligadas", async () => {
    const participantes = await clientes.vendedor
      .from("participantes")
      .select("id, contatos(whatsapp)");
    expect(participantes.error).toBeNull();
    expect(participantes.data).toHaveLength(2);
    expect(JSON.stringify(participantes.data)).not.toContain("5511900000000");

    const devolucoes = await clientes.vendedor
      .from("vendas")
      .select("id, devolucoes(id, contatos_devolucao(whatsapp, chave_pix))");
    expect(devolucoes.error).toBeNull();
    expect(JSON.stringify(devolucoes.data)).not.toContain("5511900000000");

    // Controle: a mesma consulta mostra os telefones ao admin.
    const admin = await clientes.admin
      .from("participantes")
      .select("id, contatos(whatsapp)");
    expect(JSON.stringify(admin.data)).toContain("5511900000000");
  });

  it("o desativado não lê nada, com a sessão antiga ou com uma nova", async () => {
    const nova = await entrar(contas.desativado);
    for (const cliente of [clientes.desativado, nova]) {
      for (const tabela of nomes) {
        const { linhas, error } = await ler(cliente, tabela);
        expect(error, tabela).toBeNull();
        expect(linhas, tabela).toEqual([]);
      }
    }
  });

  it("o anônimo é recusado em todas as tabelas", async () => {
    for (const tabela of nomes) {
      const { error } = await ler(clientes.anonimo, tabela);
      expect(error?.code, tabela).toBe("42501");
    }
  });
});

describe("gravação direta", () => {
  it.each(papeis)("%s não insere, altera nem apaga nada", async (papel) => {
    const antes = await Promise.all(
      nomes.map((tabela) => ler(clientes.admin, tabela)),
    );
    const tentar = async (tabela: string, i: number) => {
      const chave = tabelas[tabela];
      const linha = { ...antes[i].linhas[0] };
      // Colunas calculadas dariam outro erro, antes de conferir a permissão.
      delete linha.dia;
      delete linha.subtotal_centavos;
      const alvo = clientes[papel].from(tabela);
      const tentativas = {
        insere: await alvo.insert(linha),
        altera: await alvo
          .update({ [chave]: linha[chave] })
          .eq(chave, linha[chave]),
        apaga: await alvo.delete().eq(chave, linha[chave]),
      };
      for (const [acao, { error }] of Object.entries(tentativas)) {
        expect(error?.code, `${acao} em ${tabela}`).toBe("42501");
      }
    };
    await Promise.all(nomes.map(tentar));
    const depois = await Promise.all(
      nomes.map((tabela) => ler(clientes.admin, tabela)),
    );
    expect(depois).toEqual(antes);
  });

  it("o vendedor não vira admin nem cancela venda alheia", async () => {
    const perfil = await clientes.vendedor
      .from("perfis")
      .update({ papel: "admin" })
      .eq("id", contas.vendedor.id);
    expect(perfil.error?.code).toBe("42501");
    const venda = await clientes.vendedor
      .from("vendas")
      .update({ motivo_cancelamento: "teste" })
      .eq("id", dados.alheio.venda);
    expect(venda.error?.code).toBe("42501");

    // Os metadados da conta a própria pessoa altera: não podem valer nada.
    const { error } = await clientes.vendedor.auth.updateUser({
      data: { papel: "admin", role: "service_role" },
    });
    expect(error).toBeNull();
    await clientes.vendedor.auth.refreshSession();
    expect((await ler(clientes.vendedor, "contatos")).linhas).toEqual([]);
  });
});

describe("contas", () => {
  it("as funções de apoio não estão na API", async () => {
    for (const papel of papeis) {
      const { error } = await clientes[papel].schema("privado").rpc("e_admin");
      expect(error?.code, papel).toBe("PGRST106");
    }
  });

  it("o cadastro público está desligado", async () => {
    const { error } = await criarCliente().auth.signUp({
      email: "rls-vendedor-00000000@poe-na-conta.internal",
      password: "senha-de-teste-que-nao-entra",
    });
    expect(error?.code).toBe("signup_disabled");
  });

  it("só a chave secreta administra contas", async () => {
    for (const papel of papeis) {
      const { data } = await clientes[papel].auth.getSession();
      const resposta = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users`,
        {
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
            ...(data.session && {
              authorization: `Bearer ${data.session.access_token}`,
            }),
          },
        },
      );
      expect([401, 403], papel).toContain(resposta.status);
    }
  });

  it("redefinir a senha invalida a antiga e encerra as sessões", async () => {
    const { outro } = contas;
    const aberta = await entrar(outro);
    const senha = `${outro.senha}-nova`;
    const { error } = await servico.auth.admin.updateUserById(outro.id, {
      password: senha,
    });
    expect(error).toBeNull();
    await expect(entrar(outro)).rejects.toMatchObject({
      code: "invalid_credentials",
    });
    expect((await aberta.auth.refreshSession()).error).not.toBeNull();
    await entrar({ ...outro, senha });
  });
});
