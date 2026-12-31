"use client";

import { useState } from "react";
import { centavosDigitados, formatarReais } from "@/lib/dinheiro";
import { Campo, type PropsCampo } from "./campo";

type Props = Pick<PropsCampo, "rotulo" | "ajuda" | "erro" | "required"> & {
  /** Nome no formulário. O valor enviado é o inteiro em centavos. */
  name?: string;
  /** Com `aoMudar`, quem usa o campo guarda o valor. */
  centavos?: number | null;
  aoMudar?: (centavos: number | null) => void;
};

/**
 * Como nos apps de banco, os algarismos entram pela direita: 1250 vira
 * R$ 12,50. Assim não há dúvida entre ponto e vírgula. Vazio é diferente de
 * zero.
 */
export function CampoDinheiro({ name, centavos, aoMudar, ...props }: Props) {
  const [interno, setInterno] = useState<number | null>(null);
  const valor = centavos === undefined ? interno : centavos;

  return (
    <>
      <Campo
        {...props}
        grande
        inputMode="numeric"
        autoComplete="off"
        placeholder="R$ 0,00"
        value={valor === null ? "" : formatarReais(valor)}
        onChange={(evento) => {
          const novo = centavosDigitados(evento.target.value);
          setInterno(novo);
          aoMudar?.(novo);
        }}
      />
      {name && <input type="hidden" name={name} value={valor ?? ""} />}
    </>
  );
}
