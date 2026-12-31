import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { ProvedorAvisos } from "@/components/ui/aviso";
import { corMarca } from "@/lib/cores";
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
  themeColor: corMarca,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <ProvedorAvisos>{children}</ProvedorAvisos>
      </body>
    </html>
  );
}
