"use client";

import { useState } from "react";

/** Trecho que conta parte da história: só aparece se a pessoa pedir. */
export function Spoiler({ texto }: { texto: string }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <>
      <button
        type="button"
        lang="pt-BR"
        aria-expanded={visivel}
        onClick={() => setVisivel((v) => !v)}
        className="rounded-sm border border-borda/60 px-2 text-sm font-semibold text-texto transition-colors hover:bg-superficie"
      >
        {visivel ? "Ocultar spoiler" : "Mostrar spoiler"}
      </button>
      {visivel && <span> {texto}</span>}
    </>
  );
}
