"use client";

import {
  ChartColumn,
  Clock,
  MessageCircle,
  ReceiptText,
  ShoppingBasket,
  ShoppingCart,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = {
  vendedor: [
    { href: "/vender", nome: "Vender", Icone: ShoppingCart },
    { href: "/contas", nome: "Contas", Icone: ReceiptText },
    { href: "/meu-turno", nome: "Meu turno", Icone: Clock },
  ],
  admin: [
    { href: "/admin", nome: "Painel", Icone: ChartColumn },
    { href: "/admin/devedores", nome: "Cobrança", Icone: MessageCircle },
    { href: "/admin/participantes", nome: "Participantes", Icone: Users },
    { href: "/admin/cardapio", nome: "Produtos", Icone: ShoppingBasket },
  ],
};

export function Navegacao({ area }: { area: keyof typeof itens }) {
  const caminho = usePathname();

  return (
    <nav
      aria-label="Principal"
      className="flex gap-1 border-t border-borda bg-superficie px-2 pt-2 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
    >
      {itens[area].map(({ href, nome, Icone }) => {
        const atual =
          caminho === href ||
          (href !== "/admin" && caminho.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={atual ? "page" : undefined}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-semibold text-marca aria-[current=page]:bg-principal aria-[current=page]:text-sobre-principal"
          >
            <Icone aria-hidden size={22} />
            {nome}
          </Link>
        );
      })}
    </nav>
  );
}
