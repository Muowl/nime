"use client";

import Link from "next/link";
import { useState } from "react";
import { formatarNota, IDIOMA, textoProgresso, vocabulario, type Exemplar } from "@/lib/exemplar";
import { Capa } from "./capa";
import { Trilha } from "./trilha";
import { useProgresso } from "./use-progresso";

// O número mantém tamanho fixo independente da largura da janela, ajustando só pela quantidade de algarismos.
const TAMANHO: Record<number, string> = {
  1: "text-[7.5rem]",
  2: "text-[7rem]",
  3: "text-[5.5rem]",
  4: "text-[4.25rem]",
};

/** Cartão de título do próximo episódio: é a primeira coisa que se vê ao entrar. */
export function FaixaEpisodio({ item }: { item: Exemplar }) {
  const { assistido, concluido, avancar } = useProgresso(item);
  const { unidade, feito } = vocabulario(item.tipo);
  const proximo = concluido ? assistido : assistido + 1;
  const tamanho = TAMANHO[Math.min(String(proximo).length, 4)];
  const [fichaAberta, setFichaAberta] = useState(false);

  const temFicha = Boolean(
    item.lancamento ||
      item.categorias.length > 0 ||
      item.notaDoUser !== null ||
      item.notaGeral !== null ||
      item.notas ||
      item.sinopse,
  );

  return (
    <section className="faixa" aria-labelledby="proximo">
      <div className="px-5 py-10">
        {/* No celular, capa e número dividem a primeira linha e o resto desce; a partir de md, tudo em colunas. */}
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-5 md:flex md:items-start md:gap-6">
          <Capa
            nome={item.nome}
            imagem={item.imagem}
            prioridade
            sizes="(min-width: 768px) 176px, 112px"
            className="w-full md:w-44"
          />

          <div className="contents md:flex md:shrink-0 md:items-start md:gap-5">
            <div className="contents md:block md:w-60">
              <h1 id="proximo" className="self-end font-display leading-none">
                <span className="block text-2xl">{unidade[0].toUpperCase() + unidade.slice(1)}</span>{" "}
                <span key={proximo} className={`-ml-[0.03em] block animate-corte leading-[0.95] ${tamanho}`}>
                  {proximo}
                </span>
              </h1>

              <div className="col-span-2 mt-6 md:mt-4">
                <p className="text-2xl font-bold text-balance">
                  <Link href={`/lista/${item.id}`} className="underline-offset-4 hover:underline">
                    {item.nome}
                  </Link>
                </p>
                <Trilha assistido={assistido} total={item.total} className="mt-4 max-w-xl" />
                <p className="mt-2 font-medium">{textoProgresso({ ...item, assistido })}</p>
                <button
                  type="button"
                  onClick={avancar}
                  disabled={concluido}
                  className="botao mt-5 bg-roxo text-verde hover:bg-claro hover:text-roxo"
                >
                  {concluido ? "Concluído" : `Marcar como ${feito}`}
                </button>
              </div>
            </div>

            {item.nomeOriginal && (
              <p
                lang={IDIOMA[item.tipo]}
                className="hidden max-h-[16.5rem] shrink-0 font-display text-4xl leading-none font-bold [font-synthesis:none] [writing-mode:vertical-rl] md:block"
              >
                {item.nomeOriginal}
              </p>
            )}
          </div>

          {temFicha && (
            <div className="hidden min-w-0 flex-1 border-l-2 border-roxo/20 pl-7 min-[58rem]:block">
              <FichaRapida item={item} />
            </div>
          )}
        </div>

        {temFicha && (
          <div className="mt-6 border-t-2 border-roxo/20 pt-4 min-[58rem]:hidden">
            <button
              type="button"
              aria-expanded={fichaAberta}
              onClick={() => setFichaAberta((aberta) => !aberta)}
              className="inline-flex min-h-10 items-center gap-2 rounded-md border-2 border-roxo/40 px-3.5 py-1.5 font-semibold text-roxo transition-colors hover:bg-roxo hover:text-claro"
            >
              <span>{fichaAberta ? "Ocultar ficha rápida" : "Ver ficha rápida"}</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden
                className={`size-4 transition-transform ${fichaAberta ? "rotate-180" : ""}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
              </svg>
            </button>
            {fichaAberta && (
              <div className="mt-4 max-w-2xl">
                <FichaRapida item={item} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function FichaRapida({ item }: { item: Exemplar }) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">
          {item.tipo}
          {item.lancamento && ` de ${item.lancamento.slice(0, 4)}`}
        </span>
        {item.notaDoUser !== null && (
          <span className="inline-flex items-center rounded-sm bg-roxo px-2 py-0.5 text-sm font-semibold tabular-nums text-verde">
            Sua nota {formatarNota(item.notaDoUser)}
          </span>
        )}
        {item.notaGeral !== null && (
          <span
            title="Média na AniList"
            className="inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-sm font-semibold tabular-nums text-roxo ring-1 ring-roxo/40 ring-inset"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-roxo">
              <path d="M8 1.5l2 4.1 4.5.65-3.25 3.17.77 4.48L8 11.78 3.98 13.9l.77-4.48L1.5 6.25l4.5-.65z" />
            </svg>
            {formatarNota(item.notaGeral)}
          </span>
        )}
      </div>

      {item.categorias.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Categorias">
          {item.categorias.map((categoria) => (
            <li
              key={categoria}
              className="rounded-sm px-2 py-0.5 text-sm font-medium text-roxo ring-1 ring-roxo/40 ring-inset"
            >
              {categoria}
            </li>
          ))}
        </ul>
      )}

      {item.notas && (
        <div className="border-l-3 border-roxo px-3 py-1">
          <p className="text-xs font-bold tracking-wide uppercase">Suas anotações</p>
          <p className="mt-0.5 text-sm leading-snug whitespace-pre-line">{item.notas}</p>
        </div>
      )}

      {item.sinopse && (
        <p className="text-sm leading-relaxed whitespace-pre-line">{item.sinopse}</p>
      )}
    </div>
  );
}
