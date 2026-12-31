import type { ComponentProps } from "react";
import { Capa } from "@/components/capa";
import { imagemDePersonagem, imagemPropria } from "@/lib/avatares";

/** Capa de personagem. A foto provisória leva uma faixa, para ninguém achar que é a do personagem. */
export function CapaPersonagem({ imagem, ...capa }: Omit<ComponentProps<typeof Capa>, "faixa">) {
  return (
    <Capa {...capa} imagem={imagemDePersonagem(imagem)} faixa={imagemPropria(imagem) ? undefined : "Sem imagem"} />
  );
}
