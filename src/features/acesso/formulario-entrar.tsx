"use client";

import { useActionState } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { entrar, type EstadoEntrada } from "./actions";

const inicial: EstadoEntrada = {};

export function FormularioEntrar() {
  const [estado, acao, enviando] = useActionState(entrar, inicial);

  return (
    <form action={acao} className="grid gap-4">
      <Campo
        rotulo="Usuário"
        name="usuario"
        defaultValue={estado.usuario}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
      />
      <Campo
        rotulo="Senha"
        name="senha"
        type="password"
        autoComplete="current-password"
        required
      />
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>{enviando ? "Entrando..." : "Entrar"}</Botao>
    </form>
  );
}
