import type { ReactNode } from "react";

/** Erro de formulário, lido na hora pelo leitor de tela. */
export function MensagemErro({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="rounded-xl bg-divida-fundo px-3 py-2 font-semibold text-erro"
    >
      {children}
    </p>
  );
}
