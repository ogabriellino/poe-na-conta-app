"use client";

import { Plus, Search } from "lucide-react";

/** Continua a cor do cabeçalho, com a busca e o botão de cadastrar. */
export function BarraBusca({
  rotulo,
  dica,
  busca,
  aoBuscar,
  aoCadastrar,
}: {
  rotulo: string;
  /** Texto curto dentro do campo, se o rótulo não couber. */
  dica?: string;
  busca: string;
  aoBuscar: (texto: string) => void;
  aoCadastrar: () => void;
}) {
  return (
    <div className="flex gap-2.5 bg-marca px-4 pt-1 pb-3.5">
      <div className="relative min-w-0 flex-1 text-texto-suave">
        <Search
          aria-hidden
          size={20}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
        />
        <input
          type="search"
          aria-label={rotulo}
          placeholder={dica ?? rotulo}
          value={busca}
          onChange={(evento) => aoBuscar(evento.target.value)}
          autoComplete="off"
          className="h-12 w-full rounded-[14px] bg-superficie pr-3 pl-11 text-[16.5px] font-medium text-texto"
        />
      </div>
      <button
        type="button"
        onClick={aoCadastrar}
        className="flex h-12 flex-none items-center gap-1.5 rounded-[14px] bg-principal px-3.5 font-bold text-sobre-principal"
      >
        <Plus aria-hidden size={18} strokeWidth={2.6} />
        Cadastrar
      </button>
    </div>
  );
}
