import { redirect } from "next/navigation";
import { sair } from "@/features/acesso/actions";
import { obterPerfil } from "@/features/acesso/queries";

// Provisória: a tarefa 1.4 leva cada papel para a sua área.
export default async function Inicio() {
  const perfil = await obterPerfil();
  if (!perfil) redirect("/entrar");

  return (
    <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Olá, {perfil.nome}!</h1>
      <p>{perfil.papel === "admin" ? "Admin" : "Vendedor"}</p>
      <form action={sair}>
        <button className="h-12 rounded-lg border px-6 font-bold">Sair</button>
      </form>
    </main>
  );
}
