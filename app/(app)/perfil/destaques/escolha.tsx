"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Capa } from "@/components/capa";
import { salvarDestaques } from "@/lib/acoes/lista";
import { MAXIMO_DE_DESTAQUES, type Exemplar } from "@/lib/exemplar";

export function EscolhaDestaques({ animes }: { animes: Pick<Exemplar, "id" | "nome" | "imagem" | "destaque">[] }) {
  const [escolhidos, setEscolhidos] = useState(() =>
    animes
      .filter((a) => a.destaque !== null)
      .sort((a, b) => a.destaque! - b.destaque!)
      .map((a) => a.id),
  );
  const [salvando, iniciar] = useTransition();
  const cheio = escolhidos.length >= MAXIMO_DE_DESTAQUES;

  function alternar(id: number) {
    setEscolhidos((atuais) => (atuais.includes(id) ? atuais.filter((e) => e !== id) : [...atuais, id]));
  }

  return (
    <>
      <fieldset className="mt-8">
        <legend className="sr-only">Animes da sua lista</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
          {animes.map(({ id, nome, imagem }) => {
            const posicao = escolhidos.indexOf(id) + 1;
            return (
              <label key={id} className="group has-disabled:cursor-not-allowed has-disabled:opacity-50">
                <input
                  type="checkbox"
                  checked={posicao > 0}
                  disabled={cheio && posicao === 0}
                  onChange={() => alternar(id)}
                  className="sr-only"
                />
                <span className="relative block rounded-md border-4 border-transparent transition-colors group-has-checked:border-progresso group-has-focus-visible:outline-3 group-has-focus-visible:outline-azul group-has-enabled:group-hover:border-borda group-has-checked:group-hover:border-progresso">
                  <Capa nome={nome} imagem={imagem} sizes="(min-width: 640px) 176px, 160px" className="w-full" />
                  {posicao > 0 && (
                    <span
                      aria-hidden
                      className="absolute top-2 left-2 grid size-9 place-items-center rounded-sm bg-verde font-display text-xl text-roxo"
                    >
                      {posicao}
                    </span>
                  )}
                </span>
                <span className="mt-2 line-clamp-2 px-1 text-sm font-semibold">{nome}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <p role="status" className="mt-8 font-semibold tabular-nums">
        {escolhidos.length} de {MAXIMO_DE_DESTAQUES} escolhidos.
        {cheio && <span className="font-normal text-suave"> Para trocar, desmarque um.</span>}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={salvando}
          onClick={() => iniciar(() => salvarDestaques(escolhidos))}
          className="botao botao-rosa"
        >
          {salvando ? "Salvando…" : "Salvar destaques"}
        </button>
        <Link href="/perfil" className="botao botao-contorno">
          Cancelar
        </Link>
      </div>
    </>
  );
}
