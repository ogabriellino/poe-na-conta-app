import {
  Candy,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Donut,
  GlassWater,
  IceCreamBowl,
  Pizza,
  Popcorn,
  Salad,
  Sandwich,
  Utensils,
  type LucideIcon,
} from "lucide-react";

/** Ícones das categorias. A chave é gravada no banco: não a renomeie. */
export const icones: Record<string, { nome: string; Icone: LucideIcon }> = {
  talheres: { nome: "Talheres", Icone: Utensils },
  sanduiche: { nome: "Sanduíche", Icone: Sandwich },
  pizza: { nome: "Pizza", Icone: Pizza },
  salgado: { nome: "Salgado", Icone: Croissant },
  salada: { nome: "Salada", Icone: Salad },
  pipoca: { nome: "Pipoca", Icone: Popcorn },
  acai: { nome: "Açaí ou sorvete", Icone: IceCreamBowl },
  biscoito: { nome: "Biscoito", Icone: Cookie },
  rosquinha: { nome: "Rosquinha", Icone: Donut },
  bala: { nome: "Bala", Icone: Candy },
  refrigerante: { nome: "Refrigerante ou suco", Icone: CupSoda },
  agua: { nome: "Água", Icone: GlassWater },
  cafe: { nome: "Café", Icone: Coffee },
};
export const iconePadrao = "talheres";

export function IconeCategoria({
  icone,
  size = 24,
}: {
  icone: string;
  size?: number;
}) {
  const { Icone } = icones[icone] ?? icones[iconePadrao];
  return <Icone aria-hidden size={size} className="flex-none" />;
}
