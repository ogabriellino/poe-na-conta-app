"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { exigirAdmin } from "@/features/acesso/queries";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import {
  emailInterno,
  esquemaNome,
  esquemaSenhaNova,
  esquemaUsuario,
} from "@/lib/usuario";

const esquemaCriacao = z.object({
  nome: esquemaNome,
  usuario: esquemaUsuario,
  senha: esquemaSenhaNova,
});
const esquemaRedefinicao = z.object({ id: z.uuid(), senha: esquemaSenhaNova });
const esquemaAcesso = z.object({
  id: z.uuid(),
  ativo: z.enum(["true", "false"]).transform((valor) => valor === "true"),
});

export type EstadoUsuario = {
  feito?: true;
  erro?: string;
  campos?: { nome?: string[]; usuario?: string[]; senha?: string[] };
  /** O que foi digitado, menos a senha, para não precisar repetir. */
  digitado?: { nome: string; usuario: string };
};

const falhou = "Não foi possível salvar agora. Tente de novo.";
const naoEncontrado = "Vendedor não encontrado. Atualize a tela.";

/** O app só cria vendedores: o admin vem do script `npm run admin:criar`. */
export async function criarVendedor(
  _anterior: EstadoUsuario,
  formulario: FormData,
): Promise<EstadoUsuario> {
  await exigirAdmin();
  const digitado = {
    nome: String(formulario.get("nome") ?? ""),
    usuario: String(formulario.get("usuario") ?? ""),
  };
  const entrada = esquemaCriacao.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) {
    return { campos: z.flattenError(entrada.error).fieldErrors, digitado };
  }
  const { nome, usuario, senha } = entrada.data;

  const supabase = criarClienteAdmin();
  const { data, error } = await supabase.auth.admin.createUser({
    email: emailInterno(usuario),
    password: senha,
    email_confirm: true,
  });
  if (error) {
    if (error.code === "email_exists") {
      return { campos: { usuario: ["Este usuário já existe."] }, digitado };
    }
    return { ...recusaDeSenha(error.code), digitado };
  }

  const { error: falha } = await supabase
    .from("perfis")
    .insert({ id: data.user.id, usuario, nome, papel: "vendedor" });
  if (falha) {
    console.error("Falha ao criar o perfil:", falha.code);
    // Sem perfil o login não serve, e o nome ficaria preso: desfaz.
    const { error: sobra } = await supabase.auth.admin.deleteUser(data.user.id);
    if (sobra) console.error("Login sem perfil:", data.user.id, sobra.code);
    return { erro: falhou, digitado };
  }

  refresh();
  return { feito: true };
}

export async function redefinirSenha(
  _anterior: EstadoUsuario,
  formulario: FormData,
): Promise<EstadoUsuario> {
  await exigirAdmin();
  const entrada = esquemaRedefinicao.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) {
    const { senha } = z.flattenError(entrada.error).fieldErrors;
    return senha ? { campos: { senha } } : { erro: naoEncontrado };
  }
  const { id, senha } = entrada.data;

  const supabase = criarClienteAdmin();
  const { data: vendedor, error: falha } = await supabase
    .from("perfis")
    .select("id")
    .eq("id", id)
    .eq("papel", "vendedor")
    .maybeSingle();
  if (falha) return { erro: falhou };
  if (!vendedor) return { erro: naoEncontrado };

  const { error } = await supabase.auth.admin.updateUserById(id, {
    password: senha,
  });
  return error ? recusaDeSenha(error.code) : { feito: true };
}

/** Desativado, o vendedor perde o acesso na hora: o RLS confere a cada leitura. */
export async function mudarAcesso(
  _anterior: EstadoUsuario,
  formulario: FormData,
): Promise<EstadoUsuario> {
  await exigirAdmin();
  const entrada = esquemaAcesso.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return { erro: naoEncontrado };
  const { id, ativo } = entrada.data;

  // Só vendedores: assim o app nunca fica sem admin.
  const { data, error } = await criarClienteAdmin()
    .from("perfis")
    .update({ ativo })
    .eq("id", id)
    .eq("papel", "vendedor")
    .select("id");
  if (error) return { erro: falhou };
  if (data.length === 0) return { erro: naoEncontrado };

  refresh();
  return { feito: true };
}

function recusaDeSenha(codigo: string | undefined): EstadoUsuario {
  if (codigo === "weak_password") {
    return { campos: { senha: ["Senha fraca demais. Escolha outra."] } };
  }
  console.error("Falha ao salvar o login:", codigo);
  return { erro: falhou };
}
