import "server-only";
import { cache } from "react";
import { z } from "zod";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const colunas = "id, nome, inicio, fim, teste, ativo";

/** O evento em que os vendedores trabalham. Nulo se nenhum está ativo. */
export const obterEventoAtivo = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("eventos")
    .select(colunas)
    .eq("ativo", true)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler o evento ativo: ${error.code}`);
  return data;
});

export async function listarEventos() {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("eventos")
    .select(colunas)
    .order("ativo", { ascending: false })
    .order("inicio", { ascending: false })
    .order("nome");
  if (error) throw new Error(`Falha ao ler os eventos: ${error.code}`);
  return data;
}

export type Evento = Awaited<ReturnType<typeof listarEventos>>[number];

/**
 * Evento de uma tela do admin: o do endereço (`?evento=`), para preparar um
 * retiro enquanto outro está ativo, ou o ativo.
 */
export async function escolherEvento(
  parametros: Promise<Record<string, string | string[] | undefined>>,
): Promise<Evento | null> {
  const { evento } = await parametros;
  const id = z.uuid().safeParse(evento);
  if (!id.success) return obterEventoAtivo();

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("eventos")
    .select(colunas)
    .eq("id", id.data)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler o evento: ${error.code}`);
  return data;
}
