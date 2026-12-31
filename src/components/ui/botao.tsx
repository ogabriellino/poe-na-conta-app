import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

const variantes = {
  principal: "bg-principal text-sobre-principal",
  secundario: "bg-secundaria text-sobre-secundaria",
  perigo: "bg-divida-fundo text-erro",
};

/** Classes do botão, para usar também em links. */
export function estiloBotao(variante: keyof typeof variantes = "principal") {
  return `flex min-h-12.5 w-full items-center justify-center gap-2 rounded-2xl px-5 text-[16.5px] font-bold disabled:opacity-60 ${variantes[variante]}`;
}

type Props = Omit<ComponentProps<"button">, "className"> & {
  variante?: keyof typeof variantes;
  /** Mostra que está trabalhando e impede um segundo toque. */
  ocupado?: boolean;
};

export function Botao({
  variante,
  ocupado = false,
  disabled,
  children,
  ...props
}: Props) {
  return (
    <button
      {...props}
      disabled={disabled || ocupado}
      aria-busy={ocupado || undefined}
      className={estiloBotao(variante)}
    >
      {ocupado && (
        <LoaderCircle
          aria-hidden
          size={20}
          className="animate-spin motion-reduce:hidden"
        />
      )}
      {children}
    </button>
  );
}
