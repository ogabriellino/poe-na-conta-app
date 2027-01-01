import type { Viewport } from "next";
import { Area } from "@/components/area";
import { exigirAdmin } from "@/features/acesso/queries";
import { corMarca } from "@/lib/cores";

export const viewport: Viewport = { themeColor: corMarca };

export default async function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  await exigirAdmin();
  return <Area area="admin">{children}</Area>;
}
