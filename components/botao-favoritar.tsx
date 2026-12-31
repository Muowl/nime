"use client";

import { useTransition } from "react";
import { useAvisar } from "@/components/avisos";
import { adicionarPersonagemFavorito, removerPersonagemFavorito } from "@/lib/acoes/personagens";

export function BotaoFavoritar({
  anilistId,
  nome,
  favorito,
  cheio,
  compacto = false,
  porExtenso = false,
}: {
  anilistId: number;
  nome: string;
  favorito: boolean;
  cheio: boolean;
  compacto?: boolean;
  /** Fora da lista de favoritos, "Adicionar" sozinho não diz a quê. */
  porExtenso?: boolean;
}) {
  const [pendente, iniciar] = useTransition();
  const avisar = useAvisar();

  function alternar() {
    iniciar(async () => {
      if (favorito) {
        const { perdeuFoto } = await removerPersonagemFavorito(anilistId);
        avisar(`${nome} removido dos favoritos.${perdeuFoto ? " Sua foto de perfil voltou à padrão." : ""}`);
        return;
      }
      const res = await adicionarPersonagemFavorito(anilistId);
      avisar(res.erro ?? `${nome} adicionado aos favoritos.`);
    });
  }

  if (compacto) {
    const titulo = favorito
      ? `Remover ${nome} dos favoritos`
      : cheio
        ? "Limite de personagens favoritos atingido"
        : `Adicionar ${nome} aos favoritos`;
    return (
      <button
        type="button"
        disabled={pendente || (!favorito && cheio)}
        onClick={alternar}
        aria-label={titulo}
        aria-pressed={favorito}
        title={titulo}
        className={`flex size-9 shrink-0 items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          favorito
            ? "border-verde bg-roxo text-verde hover:bg-roxo-medio"
            : "border-roxo-claro/40 text-lilas hover:border-roxo-claro hover:bg-roxo hover:text-claro"
        }`}
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className={`size-4 ${favorito ? "fill-current" : "fill-none stroke-current stroke-[1.5]"}`}
        >
          <path d="M8 1.5l2 4.1 4.5.65-3.25 3.17.77 4.48L8 11.78 3.98 13.9l.77-4.48L1.5 6.25l4.5-.65z" />
        </svg>
      </button>
    );
  }

  if (favorito) {
    return (
      <button
        type="button"
        disabled={pendente}
        onClick={alternar}
        className="botao botao-contorno mt-2.5 min-h-9 w-full px-3 py-1 text-sm"
      >
        {pendente ? "Removendo…" : porExtenso ? "Remover dos favoritos" : "Remover"}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={pendente || cheio}
      onClick={alternar}
      className="botao botao-rosa mt-2.5 min-h-9 w-full px-3 py-1 text-sm"
    >
      {pendente
        ? "Adicionando…"
        : cheio
          ? porExtenso
            ? "Limite de favoritos atingido"
            : "Limite atingido"
          : porExtenso
            ? "Adicionar aos favoritos"
            : "Adicionar"}
    </button>
  );
}
