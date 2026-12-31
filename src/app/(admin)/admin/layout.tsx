import { Area } from "@/components/area";
import { exigirAdmin } from "@/features/acesso/queries";

export default async function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  await exigirAdmin();
  return <Area area="admin">{children}</Area>;
}
