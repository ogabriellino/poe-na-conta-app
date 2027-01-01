/** Endereço e chave pública do Supabase, lidos só quando são usados. */
export function ambienteSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chave) {
    throw new Error("Faltam as variáveis do Supabase. Veja o .env.example.");
  }
  return { url, chave };
}

/** O navegador não acessa o Supabase: a sessão fica fora do alcance de scripts. */
export const opcoesCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;
