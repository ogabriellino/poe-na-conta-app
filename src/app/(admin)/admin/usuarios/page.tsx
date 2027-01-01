import type { Metadata } from "next";
import { Cabecalho } from "@/components/cabecalho";
import { exigirAdmin } from "@/features/acesso/queries";
import { ListaUsuarios } from "@/features/usuarios/lista-usuarios";
import { listarUsuarios } from "@/features/usuarios/queries";

export const metadata: Metadata = { title: "Usuários | Põe na Conta" };

export default async function Usuarios() {
  await exigirAdmin();

  return (
    <>
      <Cabecalho titulo="Usuários" voltar="/perfil" />
      <ListaUsuarios usuarios={await listarUsuarios()} />
    </>
  );
}
