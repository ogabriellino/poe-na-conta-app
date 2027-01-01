import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { ProvedorAvisos } from "@/components/ui/aviso";
import { corFundo } from "@/lib/cores";
import "./globals.css";

const titulo = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--fonte-titulo",
});
const texto = Figtree({ subsets: ["latin"], variable: "--fonte-texto" });

export const metadata: Metadata = {
  title: "Põe na Conta",
  description: "Vendas da lanchonete do retiro",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  // Cada área troca pela cor do próprio topo.
  themeColor: corFundo,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // O Chrome do iPhone acrescenta um atributo ao `html` antes do React, que
    // acusaria diferença. Vale só para esta tag, não para o conteúdo.
    <html
      lang="pt-BR"
      className={`${titulo.variable} ${texto.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh font-sans antialiased">
        <ProvedorAvisos>{children}</ProvedorAvisos>
      </body>
    </html>
  );
}
