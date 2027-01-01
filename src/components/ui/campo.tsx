"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { MensagemErro } from "./mensagem-erro";

type Textos = { rotulo: string; ajuda?: string; erro?: string };

export type PropsCampo = Omit<ComponentProps<"input">, "id" | "className"> &
  Textos & {
    /** Para valores em dinheiro, com algarismos maiores. */
    grande?: boolean;
  };

// Abaixo de 16px, o iPhone amplia a tela ao tocar no campo.
const estiloCampo =
  "w-full min-w-0 rounded-[14px] border-[1.5px] border-borda-campo bg-superficie px-3.5 text-texto aria-invalid:border-erro";
const normal = "h-12.5 text-[16.5px] font-medium";

/** Rótulo, ajuda e erro, ligados ao campo para o leitor de tela. */
function Moldura({
  rotulo,
  ajuda,
  erro,
  children,
}: Textos & {
  children: (ligacao: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid min-w-0 grid-cols-1 gap-1.5">
      <label htmlFor={id} className="text-[14.5px] font-semibold">
        {rotulo}
      </label>
      {children({
        id,
        "aria-invalid": erro ? true : undefined,
        "aria-describedby": descricao || undefined,
      })}
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-[14.5px] text-texto-suave">
          {ajuda}
        </p>
      )}
      {erro && <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>}
    </div>
  );
}

export function Campo({ rotulo, ajuda, erro, grande, ...props }: PropsCampo) {
  return (
    <Moldura {...{ rotulo, ajuda, erro }}>
      {(ligacao) => (
        <input
          {...props}
          {...ligacao}
          className={`${estiloCampo} ${
            grande ? "h-14.5 text-[23px] font-bold" : normal
          }`}
        />
      )}
    </Moldura>
  );
}

/** Lista para escolher um item. Os filhos são `option`. */
export function CampoSelecao({
  rotulo,
  ajuda,
  erro,
  ...props
}: Omit<ComponentProps<"select">, "id" | "className"> & Textos) {
  return (
    <Moldura {...{ rotulo, ajuda, erro }}>
      {(ligacao) => (
        <select
          {...props}
          {...ligacao}
          className={`${estiloCampo} ${normal}`}
        />
      )}
    </Moldura>
  );
}

export function CampoTexto({
  rotulo,
  ajuda,
  erro,
  ...props
}: Omit<ComponentProps<"textarea">, "id" | "className"> & Textos) {
  return (
    <Moldura {...{ rotulo, ajuda, erro }}>
      {(ligacao) => (
        <textarea
          {...props}
          {...ligacao}
          className={`${estiloCampo} py-3 text-[16.5px]`}
        />
      )}
    </Moldura>
  );
}
