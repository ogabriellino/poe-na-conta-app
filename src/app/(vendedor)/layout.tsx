import type { Viewport } from "next";
import { Area } from "@/components/area";
import { exigirUsuario } from "@/features/acesso/queries";
import { corMarca } from "@/lib/cores";

export const viewport: Viewport = { themeColor: corMarca };

// O admin também vende, então esta área vale para os dois papéis.
export default async function LayoutVendedor({ children }: LayoutProps<"/">) {
  await exigirUsuario();
  return <Area area="vendedor">{children}</Area>;
}
