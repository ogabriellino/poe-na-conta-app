"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { exigirAdmin } from "@/features/acesso/queries";
import {
  camposInvalidos,
  resultadoDoBanco,
  type Resultado,
} from "@/lib/resultado";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const esquemaEvento = z
  .object({
    id: z.uuid(),
    nome: z
      .string()
      .trim()
      .min(1, "Digite o nome do evento.")
      .max(60, "O nome pode ter no máximo 60 letras."),
    inicio: z.iso.date("Escolha a data de início."),
    fim: z.iso.date("Escolha a data de fim."),
    teste: z.stringbool(),
    copiar_de: z.union([z.uuid(), z.literal("")]).optional(),
  })
  .refine(({ inicio, fim }) => fim >= inicio, {
    path: ["fim"],
    error: "O fim não pode ser antes do início.",
  });

export async function salvarEvento(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = esquemaEvento.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return camposInvalidos(entrada.error);
  const { id, nome, inicio, fim, teste, copiar_de } = entrada.data;

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("salvar_evento", {
    p_id: id,
    p_nome: nome,
    p_inicio: inicio,
    p_fim: fim,
    p_teste: teste,
    p_copiar_de: copiar_de || undefined,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

export async function ativarEvento(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const id = z.uuid().safeParse(formulario.get("id"));
  if (!id.success) return { erro: "Evento não encontrado. Atualize a tela." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("ativar_evento", { p_id: id.data });
  if (!error) refresh();
  return resultadoDoBanco(error);
}
