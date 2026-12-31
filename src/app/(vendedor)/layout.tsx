import { Area } from "@/components/area";
import { exigirUsuario } from "@/features/acesso/queries";

// O admin também vende, então esta área vale para os dois papéis.
export default async function LayoutVendedor({ children }: LayoutProps<"/">) {
  await exigirUsuario();
  return <Area area="vendedor">{children}</Area>;
}
