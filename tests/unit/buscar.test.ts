import { createClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";
import { buscar } from "@/lib/supabase/buscar";

afterEach(() => vi.unstubAllGlobals());

async function erroAoEntrar(resposta: Response) {
  vi.stubGlobal("fetch", async () => resposta);
  const cliente = createClient("http://supabase.test", "chave", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: buscar },
  });
  const { error } = await cliente.auth.signInWithPassword({
    email: "ana@poe-na-conta.internal",
    password: "senha",
  });
  return error;
}

it("reconhece o bloqueio que chega como página HTML", async () => {
  const erro = await erroAoEntrar(
    new Response("<!doctype html>", {
      status: 429,
      headers: { "content-type": "text/html" },
    }),
  );
  expect(erro?.status).toBe(429);
});

it("não altera os erros que chegam como JSON", async () => {
  const erro = await erroAoEntrar(
    Response.json(
      { error_code: "invalid_credentials", msg: "Invalid login credentials" },
      { status: 400 },
    ),
  );
  expect(erro).toMatchObject({ status: 400, code: "invalid_credentials" });
});
