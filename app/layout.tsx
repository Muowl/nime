import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const display = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--fonte-display" });
const texto = Hanken_Grotesk({ subsets: ["latin"], variable: "--fonte-texto" });

export const metadata: Metadata = {
  title: { default: "Nime", template: "%s | Nime" },
  description: "Sua lista de animes, mangás, manhwas e manhuas, com o ponto exato em que você parou.",
};

export const viewport: Viewport = { themeColor: "#331155" };

export default function LayoutRaiz({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${texto.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
