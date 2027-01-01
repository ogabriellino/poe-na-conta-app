import "server-only";
import { createClient } from "@supabase/supabase-js";
import { ambienteSupabase } from "./ambiente";
import type { Database } from "./tipos";

/**
 * Cliente com a chave secreta, que ignora o RLS. Só para criar e alterar
 * contas, e sempre depois de `exigirAdmin`.
 */
export function criarClienteAdmin() {
  const { url } = ambienteSupabase();
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!chave) {
    throw new Error("Falta a SUPABASE_SECRET_KEY. Veja o .env.example.");
  }
  return createClient<Database>(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
