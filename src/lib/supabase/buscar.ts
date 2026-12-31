/**
 * `fetch` que preserva o bloqueio por excesso de tentativas. Quando ele vem da
 * proteção de rede do Supabase, a resposta é uma página HTML, e a biblioteca
 * perde o status 429 ao tentar lê-la como JSON.
 */
export const buscar: typeof fetch = async (...pedido) => {
  const resposta = await fetch(...pedido);
  const json = resposta.headers.get("content-type")?.includes("json");
  if (resposta.status !== 429 || json) return resposta;
  return Response.json({ message: "Muitas tentativas" }, { status: 429 });
};
