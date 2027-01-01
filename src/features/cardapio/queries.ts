import "server-only";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/** Cardápio de um evento, com os produtos arquivados. */
export async function lerCardapio(eventoId: string) {
  const supabase = await criarClienteServidor();
  const [categorias, produtos] = await Promise.all([
    supabase
      .from("categorias")
      .select("id, nome, icone")
      .eq("evento_id", eventoId)
      .order("ordem")
      .order("nome"),
    supabase
      .from("produtos")
      .select("id, categoria_id, nome, preco_centavos, disponivel, ativo")
      .eq("evento_id", eventoId)
      .order("nome"),
  ]);
  const error = categorias.error ?? produtos.error;
  if (error) throw new Error(`Falha ao ler o cardápio: ${error.code}`);
  return { categorias: categorias.data!, produtos: produtos.data! };
}

type Cardapio = Awaited<ReturnType<typeof lerCardapio>>;
export type Categoria = Cardapio["categorias"][number];
export type Produto = Cardapio["produtos"][number];
