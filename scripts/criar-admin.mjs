// Cria o primeiro admin. Rode no terminal: npm run admin:criar
// Os outros usuários são criados pelo admin, dentro do app.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";
import {
  emailInterno,
  esquemaSenhaNova,
  esquemaUsuario,
} from "../src/lib/usuario.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.SUPABASE_SECRET_KEY;

function parar(mensagem) {
  console.error(`\n${mensagem}`);
  process.exit(1);
}

if (!url || !chave) parar("Faltam as variáveis do Supabase no .env.local.");

const supabase = createClient(url, chave, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: admins, error: falhaLeitura } = await supabase
  .from("perfis")
  .select("usuario")
  .eq("papel", "admin")
  .eq("ativo", true);
if (falhaLeitura) parar(`Não consegui ler o banco: ${falhaLeitura.message}`);
if (admins.length > 0) {
  parar(`Já existe um admin: ${admins[0].usuario}. Nada foi criado.`);
}

// Enquanto a senha é digitada, nada aparece na tela.
let oculto = false;
const saida = new Writable({
  write(pedaco, _codificacao, pronto) {
    if (!oculto) process.stdout.write(pedaco);
    pronto();
  },
});
const leitor = createInterface({
  input: process.stdin,
  output: saida,
  terminal: process.stdin.isTTY,
});
leitor.on("SIGINT", () => parar("Cancelado. Nada foi criado."));
let encerrado = false;
leitor.on("close", () => (encerrado = true));
const linhas = leitor[Symbol.asyncIterator]();

async function perguntar(texto, { senha = false } = {}) {
  leitor.setPrompt(texto);
  if (encerrado) process.stdout.write(texto);
  else leitor.prompt();
  oculto = senha;
  const { value, done } = await linhas.next();
  oculto = false;
  if (senha) process.stdout.write("\n");
  if (done) parar("Cancelado. Nada foi criado.");
  return value;
}

function validar(esquema, valor) {
  const resultado = esquema.safeParse(valor);
  if (!resultado.success) {
    parar(`${resultado.error.issues[0].message} Nada foi criado.`);
  }
  return resultado.data;
}

console.log(`Primeiro admin em ${new URL(url).host}\n`);
const nome = (await perguntar("Nome: ")).trim();
if (!nome) parar("O nome é obrigatório. Nada foi criado.");
const usuario = validar(esquemaUsuario, await perguntar("Usuário: "));
const senha = validar(
  esquemaSenhaNova,
  await perguntar("Senha (não aparece na tela): ", { senha: true }),
);
if (senha !== (await perguntar("Repita a senha: ", { senha: true }))) {
  parar("As senhas são diferentes. Nada foi criado.");
}
leitor.close();

const { data, error } = await supabase.auth.admin.createUser({
  email: emailInterno(usuario),
  password: senha,
  email_confirm: true,
});
if (error) parar(`Não consegui criar o login: ${error.message}`);

const { error: falhaPerfil } = await supabase
  .from("perfis")
  .insert({ id: data.user.id, usuario, nome, papel: "admin" });
if (falhaPerfil) {
  // Sem perfil o login não serve para nada: desfaz para poder tentar de novo.
  const { error: falhaDesfazer } = await supabase.auth.admin.deleteUser(
    data.user.id,
  );
  parar(
    `Não consegui criar o perfil: ${falhaPerfil.message}` +
      (falhaDesfazer
        ? `\nO login ${usuario} ficou criado: apague-o no painel do Supabase.`
        : ""),
  );
}

console.log(`\nAdmin "${usuario}" criado. Já pode entrar no app.`);
