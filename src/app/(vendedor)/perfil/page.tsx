import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/cabecalho";
import { Botao, estiloBotao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { sair } from "@/features/acesso/actions";
import { exigirUsuario } from "@/features/acesso/queries";

export const metadata: Metadata = { title: "Meu perfil | Põe na Conta" };

export default async function Perfil() {
  const { nome, usuario, papel } = await exigirUsuario();

  return (
    <>
      <Cabecalho titulo="Meu perfil" />
      <main className="grid gap-4 p-4">
        <Cartao titulo={nome}>
          <p className="text-texto-suave">
            {usuario} · {papel === "admin" ? "Admin" : "Vendedor"}
          </p>
        </Cartao>
        {papel === "admin" && (
          <>
            <Link href="/admin" className={estiloBotao("secundario")}>
              Ir para a área do admin
            </Link>
            <Link href="/admin/eventos" className={estiloBotao("secundario")}>
              Eventos
            </Link>
            <Link href="/admin/usuarios" className={estiloBotao("secundario")}>
              Usuários
            </Link>
          </>
        )}
        <form action={sair}>
          <Botao variante="secundario">Sair</Botao>
        </form>
      </main>
    </>
  );
}
