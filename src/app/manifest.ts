import type { MetadataRoute } from "next";
import { corMarca, corPrincipal } from "@/lib/cores";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Põe na Conta",
    short_name: "Põe na Conta",
    description: "Vendas da lanchonete do retiro",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    theme_color: corMarca,
    background_color: corPrincipal,
    icons: [
      { src: "/icones/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icones/512-mascara.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
