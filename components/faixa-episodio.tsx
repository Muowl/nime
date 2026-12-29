"use client";

import Link from "next/link";
import { IDIOMA, textoProgresso, vocabulario, type Exemplar } from "@/lib/exemplar";
import { Capa } from "./capa";
import { Trilha } from "./trilha";
import { useProgresso } from "./use-progresso";

// O número é o centro da tela, então encolhe conforme ganha algarismos.
const TAMANHO: Record<number, string> = {
  1: "text-[clamp(8rem,24vw,19rem)]",
  2: "text-[clamp(7rem,22vw,18rem)]",
  3: "text-[clamp(4.75rem,16vw,13.5rem)]",
  4: "text-[clamp(3.5rem,12vw,10rem)]",
};

/** Cartão de título do próximo episódio: é a primeira coisa que se vê ao entrar. */
export function FaixaEpisodio({ item }: { item: Exemplar }) {
  const { assistido, concluido, avancar } = useProgresso(item);
  const { unidade, feito } = vocabulario(item.tipo);
  const proximo = concluido ? assistido : assistido + 1;
  const tamanho = TAMANHO[Math.min(String(proximo).length, 4)];

  return (
    <section className="faixa" aria-labelledby="proximo">
      <div className="mx-auto grid max-w-6xl grid-cols-[7rem_minmax(0,1fr)] gap-x-5 px-5 pt-8 pb-8 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-8 lg:grid-cols-[19rem_minmax(0,1fr)_auto] lg:gap-x-12 lg:pt-12 lg:pb-10">
        <Capa
          nome={item.nome}
          imagem={item.imagem}
          prioridade
          sizes="(min-width: 1024px) 304px, (min-width: 640px) 176px, 112px"
          className="w-full self-start lg:row-span-2"
        />

        <h1 id="proximo" className="self-end font-display leading-none lg:self-start">
          <span className="block text-xl sm:text-3xl lg:text-4xl">
            {unidade[0].toUpperCase() + unidade.slice(1)}
          </span>{" "}
          <span key={proximo} className={`-ml-[0.03em] block animate-corte leading-[0.95] ${tamanho}`}>
            {proximo}
          </span>
        </h1>

        {item.nomeOriginal && (
          <p
            lang={IDIOMA[item.tipo]}
            className="hidden max-h-[22rem] font-display text-3xl leading-tight font-bold [font-synthesis:none] [writing-mode:vertical-rl] lg:row-span-2 lg:block"
          >
            {item.nomeOriginal}
          </p>
        )}

        <div className="col-span-2 mt-6 lg:col-span-1 lg:col-start-2 lg:mt-4">
          <p className="text-xl font-bold text-balance sm:text-2xl">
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
    </section>
  );
}
