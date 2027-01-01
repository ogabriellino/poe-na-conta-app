"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { emailInterno, esquemaUsuario } from "@/lib/usuario";

const esquemaEntrada = z.object({
  usuario: z.string().trim().min(1),
  senha: z.string().min(1),
});

export type EstadoEntrada = { erro?: string; usuario?: string };

export async function entrar(
  _anterior: EstadoEntrada,
  formulario: FormData,
): Promise<EstadoEntrada> {
  const entrada = esquemaEntrada.safeParse(Object.fromEntries(formulario));
  const digitado = String(formulario.get("usuario") ?? "");
  if (!entrada.success) {
    return { erro: "Digite o usuário e a senha.", usuario: digitado };
  }

  const incorreto = {
    erro: "Usuário ou senha incorretos.",
    usuario: digitado,
  };
  const usuario = esquemaUsuario.safeParse(entrada.data.usuario);
  if (!usuario.success) return incorreto;

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailInterno(usuario.data),
    password: entrada.data.senha,
  });
  if (error) {
    if (error.code === "invalid_credentials") return incorreto;
    return {
      erro:
        error.status === 429
          ? "Muitas tentativas. Espere alguns minutos e tente de novo."
          : "Não foi possível entrar agora. Tente de novo.",
      usuario: digitado,
    };
  }

  // O RLS só mostra o perfil de quem está ativo.
  const { data: perfil, error: falha } = await supabase
    .from("perfis")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!perfil) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      erro: falha
        ? "Não foi possível entrar agora. Tente de novo."
        : "Este usuário está desativado. Fale com o admin.",
      usuario: digitado,
    };
  }

  redirect("/");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  // Só neste aparelho: o usuário pode estar logado em outro.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
