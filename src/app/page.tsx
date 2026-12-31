import { redirect } from "next/navigation";
import { exigirUsuario } from "@/features/acesso/queries";

/** Leva cada papel para a sua área. */
export default async function Inicio() {
  const { papel } = await exigirUsuario();
  redirect(papel === "admin" ? "/admin" : "/vender");
}
