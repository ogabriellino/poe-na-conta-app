"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { exigirAdmin, exigirUsuario } from "@/features/acesso/queries";
import {
  camposInvalidos,
  resultadoDoBanco,
  type Resultado,
} from "@/lib/resultado";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { icones } from "./icones";

const nome = z
  .string()
  .trim()
  .min(1, "Digite o nome.")
  .max(60, "O nome pode ter no máximo 60 letras.");

const esquemaCategoria = z.object({
  id: z.uuid(),
  evento_id: z.uuid(),
  nome,
  icone: z
    .string("Escolha um ícone.")
    .refine((icone) => Object.hasOwn(icones, icone), "Escolha um ícone."),
});
const esquemaProduto = z.object({
  id: z.uuid(),
  evento_id: z.uuid(),
  categoria_id: z.uuid("Escolha a categoria."),
  nome,
  preco_centavos: z.coerce
    .number("Digite o preço.")
    .int()
    .min(1, "Digite o preço.")
    .max(9_999_999, "O preço é alto demais."),
  disponivel: z.stringbool(),
});
const naoEncontrado = { erro: "Produto não encontrado. Atualize a tela." };

export async function salvarCategoria(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = esquemaCategoria.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return camposInvalidos(entrada.error);

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("salvar_categoria", {
    p_id: entrada.data.id,
    p_evento_id: entrada.data.evento_id,
    p_nome: entrada.data.nome,
    p_icone: entrada.data.icone,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

/** Recebe todas as categorias do evento, na ordem nova. */
export async function ordenarCategorias(
  eventoId: string,
  ids: string[],
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = z
    .object({ eventoId: z.uuid(), ids: z.array(z.uuid()).max(200) })
    .safeParse({ eventoId, ids });
  if (!entrada.success) return { erro: "Atualize a tela e tente de novo." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("ordenar_categorias", {
    p_evento_id: entrada.data.eventoId,
    p_ids: entrada.data.ids,
  });
  refresh();
  return resultadoDoBanco(error);
}

export async function salvarProduto(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = esquemaProduto.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return camposInvalidos(entrada.error);

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("salvar_produto", {
    p_id: entrada.data.id,
    p_evento_id: entrada.data.evento_id,
    p_categoria_id: entrada.data.categoria_id,
    p_nome: entrada.data.nome,
    p_preco_centavos: entrada.data.preco_centavos,
    p_disponivel: entrada.data.disponivel,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

export async function arquivarProduto(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = z
    .object({ id: z.uuid(), arquivar: z.stringbool() })
    .safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return naoEncontrado;

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("arquivar_produto", {
    p_id: entrada.data.id,
    p_arquivar: entrada.data.arquivar,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

/** O vendedor também pode, no evento ativo: o banco confere. */
export async function mudarDisponibilidade(
  id: string,
  disponivel: boolean,
): Promise<Resultado> {
  await exigirUsuario();
  const entrada = z
    .object({ id: z.uuid(), disponivel: z.boolean() })
    .safeParse({ id, disponivel });
  if (!entrada.success) return naoEncontrado;

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("mudar_disponibilidade", {
    p_id: entrada.data.id,
    p_disponivel: entrada.data.disponivel,
  });
  refresh();
  return resultadoDoBanco(error);
}
