import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { ambienteSupabase, opcoesCookie } from "./ambiente";
import type { Database } from "./tipos";

/** Cliente com a sessão de quem fez o pedido: o RLS vale sempre. */
export async function criarClienteServidor() {
  const { url, chave } = ambienteSupabase();
  const loja = await cookies();

  return createServerClient<Database>(url, chave, {
    cookieOptions: opcoesCookie,
    cookies: {
      getAll: () => loja.getAll(),
      setAll(novos) {
        try {
          for (const { name, value, options } of novos) {
            loja.set(name, value, options);
          }
        } catch {
          // Server Components não gravam cookies; quem renova a sessão é o proxy.
        }
      },
    },
  });
}
