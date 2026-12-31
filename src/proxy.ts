import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ambienteSupabase, opcoesCookie } from "@/lib/supabase/ambiente";

// Renova a sessão, que vence a cada hora, para o login durar o turno inteiro.
// Sem sessão, só a entrada abre. O papel é conferido em cada página, com
// `exigirUsuario` ou `exigirAdmin`, e no banco, pelo RLS.
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const { url, chave } = ambienteSupabase();

  const supabase = createServerClient(url, chave, {
    cookieOptions: opcoesCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(novos, cabecalhos) {
        for (const { name, value } of novos) request.cookies.set(name, value);
        resposta = NextResponse.next({ request });
        for (const { name, value, options } of novos) {
          resposta.cookies.set(name, value, options);
        }
        for (const [nome, valor] of Object.entries(cabecalhos)) {
          resposta.headers.set(nome, valor);
        }
      },
    },
  });
  const { data: sessao } = await supabase.auth.getClaims();

  if (!sessao && request.nextUrl.pathname !== "/entrar") {
    const entrada = NextResponse.redirect(new URL("/entrar", request.url));
    // Leva junto a remoção dos cookies de uma sessão inválida.
    for (const cookie of resposta.cookies.getAll()) entrada.cookies.set(cookie);
    return entrada;
  }
  return resposta;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|webmanifest)$).*)",
  ],
};
