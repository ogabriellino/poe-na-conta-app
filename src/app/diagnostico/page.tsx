import { headers } from "next/headers";

// Provisória: valida a hospedagem na Etapa 0. A Etapa 1 a remove, com a função
// `diagnostico` do banco.

const MEDICOES = 10;

async function medirBanco() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chave) return { erro: "variáveis do Supabase ausentes" };

  const tempos: number[] = [];
  try {
    // A primeira chamada inclui abrir a conexão e fica fora da mediana.
    for (let i = 0; i <= MEDICOES; i++) {
      const inicio = performance.now();
      const resposta = await fetch(new URL("/rest/v1/rpc/diagnostico", url), {
        method: "POST",
        headers: { apikey: chave, "Content-Type": "application/json" },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      const valor: unknown = await resposta.json();
      if (!resposta.ok || valor !== true) {
        return { erro: `resposta ${resposta.status}` };
      }
      tempos.push(performance.now() - inicio);
    }
  } catch {
    return { erro: "sem resposta" };
  }

  const [primeira, ...demais] = tempos.map(Math.round);
  demais.sort((a, b) => a - b);
  return {
    primeira,
    mediana: demais[Math.floor(demais.length / 2)],
    maior: demais[demais.length - 1],
  };
}

export default async function Diagnostico() {
  const proxy = (await headers()).get("x-diagnostico-proxy") === "ok";
  const banco = await medirBanco();

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">Diagnóstico</h1>
      <ul className="mt-4 space-y-2">
        <li>Proxy: {proxy ? "funcionando" : "não rodou"}</li>
        <li>
          Banco:{" "}
          {"erro" in banco
            ? `falhou (${banco.erro})`
            : `funcionando, mediana de ${banco.mediana} ms (primeira ${banco.primeira} ms, maior ${banco.maior} ms)`}
        </li>
        <li>Região do servidor: {process.env.AWS_REGION ?? "local"}</li>
      </ul>
    </main>
  );
}
