"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRef, type ReactNode } from "react";

type Props = {
  aberto: boolean;
  aoMudar: (aberto: boolean) => void;
  titulo: string;
  descricao?: string;
  children: ReactNode;
};

const posicoes = {
  dialogo:
    "top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-3xl",
  gaveta:
    "inset-x-0 bottom-0 mx-auto w-full max-w-xl rounded-t-[28px] pb-[max(1.25rem,env(safe-area-inset-bottom))]",
};

function Janela({
  posicao,
  aberto,
  aoMudar,
  titulo,
  descricao,
  children,
}: Props & { posicao: keyof typeof posicoes }) {
  // Ao fechar, o foco volta para o botão que abriu a janela.
  const origem = useRef<Element | null>(null);

  return (
    <Dialog.Root open={aberto} onOpenChange={aoMudar}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-20 bg-marca/60" />
        <Dialog.Content
          {...(!descricao && { "aria-describedby": undefined })}
          onOpenAutoFocus={() => {
            origem.current = document.activeElement;
          }}
          onCloseAutoFocus={(evento) => {
            evento.preventDefault();
            if (origem.current instanceof HTMLElement) origem.current.focus();
          }}
          className={`fixed z-20 grid max-h-[90dvh] gap-4 overflow-y-auto bg-superficie p-5 ${posicoes[posicao]}`}
        >
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="pt-2 font-titulo text-[22px] leading-tight font-bold">
              {titulo}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              className="-mt-1 -mr-2 grid size-11 flex-none place-items-center rounded-full"
            >
              <X aria-hidden />
            </Dialog.Close>
          </div>
          {descricao && (
            <Dialog.Description className="text-texto-suave">
              {descricao}
            </Dialog.Description>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Janela no centro, para confirmar uma ação. */
export function Dialogo(props: Props) {
  return <Janela posicao="dialogo" {...props} />;
}

/** Painel que sobe do rodapé, para escolher ou preencher algo. */
export function Gaveta(props: Props) {
  return <Janela posicao="gaveta" {...props} />;
}
