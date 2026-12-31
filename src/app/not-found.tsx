import Link from "next/link";
import { estiloBotao } from "@/components/ui/botao";
import { Falha } from "@/components/ui/estados";

export default function NaoEncontrada() {
  return (
    <main>
      <Falha titulo="Página não encontrada">
        <Link href="/" className={estiloBotao()}>
          Voltar ao início
        </Link>
      </Falha>
    </main>
  );
}
