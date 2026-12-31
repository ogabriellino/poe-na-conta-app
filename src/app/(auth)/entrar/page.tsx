import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormularioEntrar } from "@/features/acesso/formulario-entrar";
import { obterPerfil } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Entrar | Põe na Conta" };

// O visual definitivo entra na tarefa 1.5.
export default async function Entrar() {
  if (await obterPerfil()) redirect("/");

  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 p-6">
      <h1 className="text-center text-3xl font-bold">Põe na Conta</h1>
      <FormularioEntrar />
    </main>
  );
}
