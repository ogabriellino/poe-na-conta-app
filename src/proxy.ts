import { NextResponse, type NextRequest } from "next/server";

// Provisório: só comprova que o proxy roda na Netlify. A Etapa 1 o troca
// pela proteção de rotas.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-diagnostico-proxy", "ok");
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/diagnostico" };
