import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/cabecalho";
import { sair } from "@/features/acesso/actions";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Meu perfil | Põe na Conta" };

export default async function Perfil() {
  const { nome, usuario, papel } = await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Meu perfil" />
      <main className="grid gap-4 p-4">
        <div>
          <p className="font-bold">{nome}</p>
          <p>
            {usuario} · {papel === "admin" ? "Admin" : "Vendedor"}
          </p>
        </div>
        {papel === "admin" && (
          <Link
            href="/admin"
            className="grid h-12 place-content-center rounded-lg border font-bold"
          >
            Ir para a área do admin
          </Link>
        )}
        <form action={sair}>
          <button className="h-12 w-full rounded-lg border font-bold">
            Sair
          </button>
        </form>
      </main>
    </>
  );
}
