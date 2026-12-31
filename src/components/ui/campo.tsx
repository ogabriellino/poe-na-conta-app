"use client";

import { useId, type ComponentProps } from "react";
import { MensagemErro } from "./mensagem-erro";

export type PropsCampo = Omit<ComponentProps<"input">, "id" | "className"> & {
  rotulo: string;
  ajuda?: string;
  erro?: string;
  /** Para valores em dinheiro, com algarismos maiores. */
  grande?: boolean;
};

export function Campo({ rotulo, ajuda, erro, grande, ...props }: PropsCampo) {
  const id = useId();
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">
        {rotulo}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao || undefined}
        className={`w-full rounded-[14px] border-[1.5px] border-borda-campo bg-superficie px-3.5 text-texto aria-invalid:border-erro ${
          grande ? "h-15 text-2xl font-bold" : "h-13 text-[17px] font-medium"
        }`}
      />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-[15px] text-texto-suave">
          {ajuda}
        </p>
      )}
      {erro && <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>}
    </div>
  );
}
