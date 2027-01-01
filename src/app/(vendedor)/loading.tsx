import { CabecalhoVazio } from "@/components/cabecalho-vazio";
import { Carregando } from "@/components/ui/estados";

export default function CarregandoTela() {
  return (
    <>
      <CabecalhoVazio />
      <Carregando />
    </>
  );
}
