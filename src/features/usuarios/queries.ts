import "server-only";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export async function listarUsuarios() {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("perfis")
    .select("id, usuario, nome, papel, ativo")
    .order("ativo", { ascending: false })
    .order("nome");
  if (error) throw new Error(`Falha ao ler os usuários: ${error.code}`);
  return data;
}

export type Usuario = Awaited<ReturnType<typeof listarUsuarios>>[number];
