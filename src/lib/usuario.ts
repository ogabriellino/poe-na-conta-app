import { z } from "zod";

/** Nome de usuário: minúsculo, sem espaços nem acentos. O banco repete a regra. */
export const esquemaUsuario = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "O usuário precisa ter pelo menos 3 letras.")
  .max(30, "O usuário pode ter no máximo 30 letras.")
  .regex(
    /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/,
    "Use só letras sem acento, números, ponto, hífen ou sublinhado.",
  );

export const esquemaNome = z
  .string()
  .trim()
  .min(1, "Digite o nome.")
  .max(60, "O nome pode ter no máximo 60 letras.");

/** Regra para senhas novas. O Supabase não aceita mais de 72 bytes. */
export const esquemaSenhaNova = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .refine(
    (senha) => new TextEncoder().encode(senha).length <= 72,
    "A senha é longa demais.",
  );

/**
 * O Supabase identifica as contas por e-mail. Este é só interno: o domínio
 * `.internal` é reservado e nunca recebe mensagens.
 */
export function emailInterno(usuario: string): string {
  return `${usuario}@poe-na-conta.internal`;
}
