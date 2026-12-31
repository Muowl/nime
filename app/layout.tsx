import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Hanken_Grotesk } from "next/font/google";
import { temaAtual } from "@/lib/tema-atual";
import "./globals.css";

const display = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--fonte-display" });
const texto = Hanken_Grotesk({ subsets: ["latin"], variable: "--fonte-texto" });

export const metadata: Metadata = {
  title: { default: "Nime", template: "%s | Nime" },
  description: "Sua lista de animes, mangás, manhwas e manhuas, com o ponto exato em que você parou.",
};

const COR_CLARA = "#ffffff";
const COR_ESCURA = "#331155";

/** A cor da barra do navegador acompanha o fundo da página. */
export async function generateViewport(): Promise<Viewport> {
  const tema = await temaAtual();
  if (tema === "sistema") {
    return {
      themeColor: [
        { media: "(prefers-color-scheme: light)", color: COR_CLARA },
        { media: "(prefers-color-scheme: dark)", color: COR_ESCURA },
      ],
    };
  }
  return { themeColor: tema === "claro" ? COR_CLARA : COR_ESCURA };
}

export default async function LayoutRaiz({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-tema={await temaAtual()} className={`${display.variable} ${texto.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
