import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { emailInterno } from "@/lib/usuario";

// Fixo no projeto de desenvolvimento: este teste cria e apaga dados.
const projeto = "bxgvhkxerqikusznvmrv";

process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const chaveSecreta = process.env.SUPABASE_SECRET_KEY ?? "";
if (new URL(url).host !== `${projeto}.supabase.co`) {
  throw new Error(
    "O .env.local não aponta para o Supabase de desenvolvimento.",
  );
}

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };
export const criarCliente = () => createClient(url, chavePublica, semSessao);
export const servico = createClient(url, chaveSecreta, semSessao);

/** Roda SQL como dono do banco, pela CLI do Supabase já conectada. */
export function sql(comando: string): Record<string, unknown>[] {
  const pasta = mkdtempSync(join(tmpdir(), "rls-"));
  const arquivo = join(pasta, "comando.sql");
  try {
    writeFileSync(arquivo, comando);
    const saida = execFileSync(
      process.execPath,
      [
        "node_modules/supabase/dist/supabase.js",
        ...["db", "query", `--remote=${projeto}`, "--file", arquivo],
        ...["--output-format", "json", "--agent", "no", "--yes"],
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 45_000 },
    );
    return saida.trim() ? JSON.parse(saida) : [];
  } finally {
    rmSync(pasta, { recursive: true });
  }
}

/** Nome que marca tudo o que o teste cria, para a limpeza achar só isso. */
export const marca = "[teste automático de RLS]";
const usuariosDeTeste =
  "^rls-(vendedor|outro|admin|desativado)-[0-9a-f]{8}$" as const;

export type Conta = { id: string; usuario: string; senha: string };

export async function criarConta(
  tipo: "vendedor" | "outro" | "admin" | "desativado",
): Promise<Conta> {
  const usuario = `rls-${tipo}-${randomBytes(4).toString("hex")}`;
  const senha = randomBytes(24).toString("base64url");
  const { data, error } = await servico.auth.admin.createUser({
    email: emailInterno(usuario),
    password: senha,
    email_confirm: true,
  });
  if (error) throw error;
  const { error: falha } = await servico.from("perfis").insert({
    id: data.user.id,
    usuario,
    nome: marca,
    papel: tipo === "admin" ? "admin" : "vendedor",
  });
  if (falha) throw falha;
  return { id: data.user.id, usuario, senha };
}

export async function entrar({ usuario, senha }: Omit<Conta, "id">) {
  const cliente = criarCliente();
  const { error } = await cliente.auth.signInWithPassword({
    email: emailInterno(usuario),
    password: senha,
  });
  if (error) throw error;
  return cliente;
}

/**
 * Apaga o que o teste criou, inclusive sobras de uma execução interrompida.
 * O app nunca apaga nada; aqui são só dados fictícios.
 */
export function limpar() {
  const eventos = `(select id from public.eventos where nome like '${marca}%')`;
  const perfis = `(select id from public.perfis where usuario ~ '${usuariosDeTeste}' and nome = '${marca}')`;
  sql(`
    begin;
    delete from public.backups where erro = '${marca}';
    delete from public.configuracoes_pix where atualizado_por in ${perfis};
    delete from public.cobrancas where comanda_id in (select id from public.comandas where evento_id in ${eventos});
    delete from public.contatos_devolucao where devolucao_id in (select id from public.devolucoes where evento_id in ${eventos});
    delete from public.devolucoes where evento_id in ${eventos};
    delete from public.pagamentos where evento_id in ${eventos};
    delete from public.itens_venda where evento_id in ${eventos};
    delete from public.vendas where evento_id in ${eventos};
    delete from public.retiradas where turno_id in (select id from public.turnos where evento_id in ${eventos});
    delete from public.turnos where evento_id in ${eventos};
    delete from public.contatos where participante_id in (select id from public.participantes where evento_id in ${eventos});
    delete from public.participantes where evento_id in ${eventos};
    delete from public.comandas where evento_id in ${eventos};
    delete from public.familias where evento_id in ${eventos};
    delete from public.produtos where evento_id in ${eventos};
    delete from public.categorias where evento_id in ${eventos};
    delete from public.eventos where nome like '${marca}%';
    delete from public.perfis where usuario ~ '${usuariosDeTeste}' and nome = '${marca}';
    delete from auth.users u
      where split_part(u.email, '@', 1) ~ '${usuariosDeTeste}'
        and u.email like '%@poe-na-conta.internal'
        and not exists (select 1 from public.perfis p where p.id = u.id);
    commit;
  `);
  devolverEventoAtivo();
}

// Fica em arquivo para a próxima execução devolver o evento se esta for
// interrompida.
const suspenso = "node_modules/.cache/evento-suspenso-rls";

/**
 * Só pode haver um evento ativo, e o teste precisa do dele. O que estiver em
 * uso é desativado durante o teste, e `limpar` o ativa de novo.
 */
export function suspenderEventoAtivo() {
  const [evento] = sql(`
    select e.id, exists (
      select 1 from public.turnos t where t.evento_id = e.id and t.fechado_em is null
    ) as com_turno
    from public.eventos e where e.ativo`);
  if (!evento) return;
  if (evento.com_turno) {
    throw new Error("Há um turno aberto no evento ativo. Feche-o antes.");
  }
  mkdirSync("node_modules/.cache", { recursive: true });
  writeFileSync(suspenso, String(evento.id));
  sql(`update public.eventos set ativo = false where id = '${evento.id}'`);
}

function devolverEventoAtivo() {
  if (!existsSync(suspenso)) return;
  const id = readFileSync(suspenso, "utf8");
  sql(`update public.eventos set ativo = true
    where id = '${id}' and not exists (select 1 from public.eventos where ativo)`);
  rmSync(suspenso);
}

/** Um evento ativo e outro encerrado, com movimento de dois vendedores. */
export function semear(vendedor: Conta, outro: Conta, admin: Conta) {
  const nomes = [
    ...["evento", "categoria", "produto", "familia", "comanda"],
    ...["participante", "turno", "retirada", "venda", "item", "pagamento"],
    ...["devolucao", "cobranca"],
  ] as const;
  type Ids = Record<(typeof nomes)[number], string>;
  const novos = () =>
    Object.fromEntries(nomes.map((nome) => [nome, randomUUID()])) as Ids;

  const meu = novos(); // evento ativo, turno do vendedor
  const alheio = { ...novos(), evento: meu.evento }; // evento ativo, turno do outro
  const antigo = novos(); // evento encerrado, turno do próprio vendedor
  const avulso = {
    pagamento: randomUUID(),
    devolucao: randomUUID(),
    vendaPix: randomUUID(),
    backup: randomUUID(),
  };
  const op = "gen_random_uuid()";

  const evento = (ids: Ids, ativo: boolean) => `
    insert into public.eventos (id, nome, inicio, fim, teste, ativo)
      values ('${ids.evento}', '${marca} ${ativo ? "atual" : "antigo"}', '2027-01-01', '2027-01-02', true, ${ativo});`;
  const movimento = (ids: Ids, dono: Conta, fechado: boolean, n: number) => `
    insert into public.categorias (id, evento_id, nome, icone) values ('${ids.categoria}', '${ids.evento}', 'Categoria ${n}', 'x');
    insert into public.produtos (id, evento_id, categoria_id, nome, preco_centavos) values ('${ids.produto}', '${ids.evento}', '${ids.categoria}', 'Produto ${n}', 500);
    insert into public.familias (id, evento_id, codigo) values ('${ids.familia}', '${ids.evento}', 'F${n}');
    insert into public.comandas (id, evento_id, titular_id) values ('${ids.comanda}', '${ids.evento}', '${ids.participante}');
    insert into public.participantes (id, evento_id, nome, igreja, familia_id, comanda_id) values ('${ids.participante}', '${ids.evento}', 'Fictício ${n}', 'Teste', '${ids.familia}', '${ids.comanda}');
    insert into public.contatos (participante_id, whatsapp) values ('${ids.participante}', '5511900000000');
    insert into public.turnos (id, operacao_id, evento_id, numero, vendedor_id, aberto_em, troco_inicial_centavos, fechado_em, fechado_por, esperado_centavos, contado_centavos)
      values ('${ids.turno}', ${op}, '${ids.evento}', 1, '${dono.id}', now() - interval '1 hour', 1000, ${fechado ? `now(), '${dono.id}', 1000, 1000` : "null, null, null, null"});
    insert into public.retiradas (id, operacao_id, turno_id, valor_centavos, motivo, registrado_por) values ('${ids.retirada}', ${op}, '${ids.turno}', 100, 'teste', '${dono.id}');
    insert into public.vendas (id, operacao_id, evento_id, turno_id, forma, participante_id, comanda_id, total_centavos, registrado_por)
      values ('${ids.venda}', ${op}, '${ids.evento}', '${ids.turno}', 'conta', '${ids.participante}', '${ids.comanda}', 500, '${dono.id}');
    insert into public.itens_venda (id, evento_id, venda_id, produto_id, nome, preco_centavos, quantidade) values ('${ids.item}', '${ids.evento}', '${ids.venda}', '${ids.produto}', 'Produto', 500, 1);
    insert into public.pagamentos (id, operacao_id, evento_id, comanda_id, turno_id, valor_centavos, forma, registrado_por)
      values ('${ids.pagamento}', ${op}, '${ids.evento}', '${ids.comanda}', '${ids.turno}', 200, 'dinheiro', '${dono.id}');
    insert into public.devolucoes (id, operacao_id, evento_id, comanda_id, turno_id, valor_centavos, forma, situacao, registrado_por, concluido_em, concluido_por)
      values ('${ids.devolucao}', ${op}, '${ids.evento}', '${ids.comanda}', '${ids.turno}', 50, 'dinheiro', 'feita', '${dono.id}', now(), '${dono.id}');
    insert into public.cobrancas (id, comanda_id, saldo_centavos, cobrado_por) values ('${ids.cobranca}', '${ids.comanda}', 300, '${admin.id}');`;

  sql(`
    begin;
    ${evento(meu, true)}
    ${evento(antigo, false)}
    ${movimento(alheio, outro, true, 1)}
    ${movimento(meu, vendedor, false, 2)}
    ${movimento(antigo, vendedor, true, 3)}
    insert into public.pagamentos (id, operacao_id, evento_id, comanda_id, valor_centavos, forma, registrado_por)
      values ('${avulso.pagamento}', ${op}, '${meu.evento}', '${meu.comanda}', 100, 'pix', '${admin.id}');
    insert into public.vendas (id, operacao_id, evento_id, turno_id, forma, total_centavos, registrado_por, cancelado_em, cancelado_por, motivo_cancelamento)
      values ('${avulso.vendaPix}', ${op}, '${meu.evento}', '${meu.turno}', 'pix', 500, '${vendedor.id}', now(), '${vendedor.id}', 'teste');
    insert into public.devolucoes (id, operacao_id, evento_id, venda_id, turno_id, valor_centavos, forma, situacao, registrado_por)
      values ('${avulso.devolucao}', ${op}, '${meu.evento}', '${avulso.vendaPix}', '${meu.turno}', 500, 'pix', 'pendente', '${vendedor.id}');
    insert into public.contatos_devolucao (devolucao_id, nome, chave_pix, whatsapp) values ('${avulso.devolucao}', 'Fictício', 'teste', '5511900000000');
    insert into public.backups (id, situacao, erro) values ('${avulso.backup}', 'erro', '${marca}');
    insert into public.configuracoes_pix (chave, recebedor, cidade, banco, atualizado_por)
      values ('teste', 'TESTE', 'TESTE', 'Teste', '${admin.id}') on conflict do nothing;
    commit;
  `);
  return { meu, alheio, antigo, avulso };
}
