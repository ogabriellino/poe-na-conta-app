"use client";

import { Check } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const Contexto = createContext<(texto: string) => void>(() => {});

/** Mostra uma confirmação curta, como "Participante cadastrado". */
export const useAviso = () => useContext(Contexto);

const duracao = 4000;

export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<{ texto: string } | null>(null);
  // Um objeto novo a cada chamada reinicia o tempo, mesmo com o texto igual.
  const avisar = useCallback((texto: string) => setAviso({ texto }), []);

  useEffect(() => {
    if (!aviso) return;
    const relogio = setTimeout(() => setAviso(null), duracao);
    return () => clearTimeout(relogio);
  }, [aviso]);

  return (
    <Contexto value={avisar}>
      {children}
      {/* Sempre na página, para o leitor de tela anunciar o que entra nela. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-md"
      >
        {aviso && (
          <p className="flex items-center gap-2.5 rounded-[14px] bg-aviso px-4 py-3.5 font-semibold text-sobre-aviso">
            <Check aria-hidden size={20} className="flex-none" />
            {aviso.texto}
          </p>
        )}
      </div>
    </Contexto>
  );
}
