import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { ambienteSupabase, opcoesCookie } from "./ambiente";
import { buscar } from "./buscar";
import type { Database } from "./tipos";

/** Cliente com a sessão de quem fez o pedido: o RLS vale sempre. */
export async function criarClienteServidor() {
  // Os cookies vêm primeiro: assim o build sabe que a tela depende do login e
  // não tenta gerá-la, o que falharia onde não há as variáveis, como no Actions.
  const loja = await cookies();
  const { url, chave } = ambienteSupabase();

  return createServerClient<Database>(url, chave, {
    global: { fetch: buscar },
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
