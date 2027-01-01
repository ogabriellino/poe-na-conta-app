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
import { normalizarTelefone } from "@/lib/telefone";

const texto = (falta: string) =>
  z.string().trim().min(1, falta).max(100, "Use no máximo 100 letras.");
const whatsapp = z.string().transform((digitado, contexto) => {
  const numero = normalizarTelefone(digitado);
  if (numero !== undefined) return numero;
  contexto.addIssue({
    code: "custom",
    message: "Confira o WhatsApp: use DDD e número.",
  });
  return z.NEVER;
});
const comanda = z.enum(
  ["individual", "familia", "responsavel"],
  "Escolha a comanda.",
);

const esquemaCadastro = z.object({
  id: z.uuid(),
  nome: texto("Digite o nome."),
  igreja: texto("Digite a igreja."),
  whatsapp,
});
const esquemaParticipante = esquemaCadastro.extend({
  evento_id: z.uuid(),
  familia: z.string().trim().max(30, "Use no máximo 30 letras."),
  comanda,
});
const esquemaImportacao = z.object({
  eventoId: z.uuid(),
  linhas: z
    .array(
      z.object({
        id: z.uuid(),
        nome: texto("Falta o nome."),
        igreja: texto("Falta a igreja."),
        familia: z.string().trim().max(30).nullable(),
        whatsapp: z
          .string()
          .regex(/^55\d{10,11}$/)
          .nullable(),
        comanda,
      }),
    )
    .min(1)
    .max(500),
});

/** Cria ou altera, com família e comanda. */
export async function salvarParticipante(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = esquemaParticipante.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return camposInvalidos(entrada.error);
  const { data } = entrada;

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("salvar_participante", {
    p_id: data.id,
    p_evento_id: data.evento_id,
    p_nome: data.nome,
    p_igreja: data.igreja,
    p_comanda: data.comanda,
    p_familia: data.familia || undefined,
    p_whatsapp: data.whatsapp ?? undefined,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

/** Cadastro na hora, pelo vendedor: sempre com comanda individual. */
export async function cadastrarParticipante(
  _anterior: Resultado,
  formulario: FormData,
): Promise<Resultado> {
  await exigirUsuario();
  const entrada = esquemaCadastro.safeParse(Object.fromEntries(formulario));
  if (!entrada.success) return camposInvalidos(entrada.error);
  const { data } = entrada;

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("cadastrar_participante", {
    p_id: data.id,
    p_nome: data.nome,
    p_igreja: data.igreja,
    p_whatsapp: data.whatsapp ?? undefined,
  });
  if (!error) refresh();
  return resultadoDoBanco(error);
}

/** Grava todas as linhas ou nenhuma. */
export async function importarParticipantes(
  eventoId: string,
  linhas: z.input<typeof esquemaImportacao>["linhas"],
): Promise<Resultado> {
  await exigirAdmin();
  const entrada = esquemaImportacao.safeParse({ eventoId, linhas });
  if (!entrada.success) {
    return { erro: "Não foi possível ler as linhas. Cole de novo." };
  }

  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("importar_participantes", {
    p_evento_id: entrada.data.eventoId,
    p_linhas: entrada.data.linhas,
  });
  const resultado = resultadoDoBanco(error);
  // Aqui não há campos: o erro de um deles vira a mensagem geral.
  const doCampo = Object.values(resultado.campos ?? {})[0]?.[0];
  return doCampo ? { erro: doCampo } : resultado;
}
