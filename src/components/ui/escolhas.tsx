"use client";

import { useId, type ReactNode } from "react";

/** Botões em linha para filtrar uma lista. Rolam para o lado se não couberem. */
export function Filtros<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  rotulo: string;
  opcoes: { valor: T; nome: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
    >
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          aria-pressed={opcao.valor === valor}
          onClick={() => aoMudar(opcao.valor)}
          className="min-h-11 flex-none rounded-full bg-superficie px-4 font-semibold aria-pressed:bg-selecao aria-pressed:text-sobre-selecao"
        >
          {opcao.nome}
        </button>
      ))}
    </div>
  );
}

/** Opções com explicação, em que só uma vale. */
export function Opcoes<T extends string>({
  rotulo,
  name,
  opcoes,
  valor,
  aoMudar,
  colunas,
}: {
  rotulo: string;
  name: string;
  opcoes: {
    valor: T;
    nome: ReactNode;
    ajuda?: string;
    bloqueada?: boolean;
  }[];
  valor: T | "";
  aoMudar: (valor: T) => void;
  /** Lado a lado, para opções curtas. */
  colunas?: boolean;
}) {
  return (
    <fieldset className="grid min-w-0 gap-1.5">
      <legend className="mb-1.5 text-[14.5px] font-semibold">{rotulo}</legend>
      <div className={colunas ? "flex flex-wrap gap-2" : "grid gap-2"}>
        {opcoes.map((opcao) => (
          <label
            key={opcao.valor}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-borda-campo px-3.5 py-2 has-checked:border-selecao has-checked:bg-selecao has-checked:text-sobre-selecao has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-selecao ${
              opcao.bloqueada ? "cursor-default opacity-60" : ""
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opcao.valor}
              checked={opcao.valor === valor}
              disabled={opcao.bloqueada}
              onChange={() => aoMudar(opcao.valor)}
              className="sr-only"
            />
            <span className="grid gap-0.5">
              <span className="font-semibold">{opcao.nome}</span>
              {opcao.ajuda && (
                <span className="text-[14.5px]">{opcao.ajuda}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Liga e desliga. Com `name`, envia "true" ou "false" no formulário. */
export function Interruptor({
  rotulo,
  ajuda,
  name,
  ligado,
  aoMudar,
}: {
  rotulo: string;
  ajuda?: string;
  name?: string;
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="grid gap-0.5">
        <span id={id} className="font-semibold">
          {rotulo}
        </span>
        {ajuda && (
          <span id={`${id}-ajuda`} className="text-[14.5px] text-texto-suave">
            {ajuda}
          </span>
        )}
      </div>
      <Chave
        ligado={ligado}
        aoMudar={aoMudar}
        aria-labelledby={id}
        aria-describedby={ajuda && `${id}-ajuda`}
      />
      {name && <input type="hidden" name={name} value={String(ligado)} />}
    </div>
  );
}

/** Só a chave, para listas. Precisa de um nome para o leitor de tela. */
export function Chave({
  ligado,
  aoMudar,
  disabled,
  ...nome
}: {
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}) {
  return (
    <button
      {...nome}
      type="button"
      role="switch"
      aria-checked={ligado}
      disabled={disabled}
      onClick={() => aoMudar(!ligado)}
      className="grid h-11 w-13 flex-none place-items-center rounded-full"
    >
      <span
        aria-hidden
        className={`flex h-7.5 w-13 items-center rounded-full p-0.75 ${
          ligado ? "justify-end bg-recebido" : "justify-start bg-borda-campo"
        }`}
      >
        <span className="size-6 rounded-full bg-superficie" />
      </span>
    </button>
  );
}
