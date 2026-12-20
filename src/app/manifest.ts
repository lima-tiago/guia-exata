import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guia Exata",
    short_name: "Guia Exata",
    description:
      "Plataforma para dentistas e faturistas converterem fotos de guias odontológicas em lotes XML válidos no padrão ANS TISS 4.x, com revisão assistida e hash MD5.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0B4F8A",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
