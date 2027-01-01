import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { FaixaTopo } from "@/components/faixa-topo";
import { Silhueta } from "@/components/silhueta";
import { FormularioEntrar } from "@/features/acesso/formulario-entrar";
import { obterPerfil } from "@/features/acesso/queries";
import { corEntrada } from "@/lib/cores";

export const metadata: Metadata = { title: "Entrar | Põe na Conta" };
export const viewport: Viewport = { themeColor: corEntrada };

export default async function Entrar() {
  if (await obterPerfil()) redirect("/");

  return (
    <main
      data-tela="entrada"
      className="mx-auto flex min-h-dvh max-w-md flex-col bg-marca"
    >
      <FaixaTopo cor="bg-entrada" />
      <div className="relative flex min-h-52 flex-1 items-center justify-center gap-4.5 bg-entrada pb-15">
        <div
          aria-hidden
          style={{ "--silhueta": "url(/marca/bolinhas.svg)" } as CSSProperties}
          className="silhueta absolute inset-0 bg-entrada-bolinhas"
        />
        <Image
          src="/marca/simbolo.svg"
          alt=""
          width={98}
          height={114}
          priority
          className="relative"
        />
        <h1 className="relative font-titulo text-[47px] leading-[0.92] font-extrabold tracking-[-0.035em] text-marca">
          Põe na
          <br />
          Conta
        </h1>
      </div>
      <div className="relative -mt-7 rounded-t-[28px] bg-marca px-5 pt-6.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sobre-marca">
        <div className="mx-auto grid max-w-sm gap-4">
          <FormularioEntrar />
          <p className="text-center text-[14.5px] text-sobre-marca-suave">
            Esqueceu a senha? Peça uma nova ao admin.
          </p>
          <div className="mt-2 flex items-center justify-center gap-5.5 text-entrada">
            <Silhueta
              arquivo="/marca/ja.png"
              nome="JA"
              className="h-10.5 w-[64.9px]"
            />
            <Silhueta
              arquivo="/marca/mrnt.png"
              nome="MRNT"
              className="h-7.5 w-[91.5px]"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
