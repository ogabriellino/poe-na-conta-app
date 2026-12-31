import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Põe na Conta",
  description: "Vendas da lanchonete do retiro",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
