"use client";

import { useActionState } from "react";
import { entrar, type EstadoEntrada } from "./actions";

const inicial: EstadoEntrada = {};
const campo = "mt-1 h-12 w-full rounded-lg border px-3 text-base";

export function FormularioEntrar() {
  const [estado, acao, enviando] = useActionState(entrar, inicial);

  return (
    <form action={acao} className="grid gap-4">
      <label>
        Usuário
        <input
          name="usuario"
          defaultValue={estado.usuario}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className={campo}
        />
      </label>
      <label>
        Senha
        <input
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          className={campo}
        />
      </label>
      <p role="alert">{estado.erro}</p>
      <button
        disabled={enviando}
        className="h-12 rounded-lg border font-bold disabled:opacity-60"
      >
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
