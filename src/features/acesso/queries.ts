import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/** Perfil de quem está logado. Nulo sem sessão ou com o usuário desativado. */
export const obterPerfil = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data: sessao } = await supabase.auth.getClaims();
  if (!sessao) return null;

  const { data, error } = await supabase
    .from("perfis")
    .select("id, usuario, nome, papel")
    .eq("id", sessao.claims.sub)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler o perfil: ${error.code}`);
  return data;
});

/**
 * Toda página protegida chama `exigirUsuario` ou `exigirAdmin`. Não basta o
 * layout: ele não roda de novo quando se troca de tela.
 */
export async function exigirUsuario() {
  return (await obterPerfil()) ?? redirect("/entrar");
}

export async function exigirAdmin() {
  const perfil = await exigirUsuario();
  if (perfil.papel !== "admin") redirect("/vender");
  return perfil;
}
