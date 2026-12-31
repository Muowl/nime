import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BotaoFavoritar } from "@/components/botao-favoritar";
import { Capa } from "@/components/capa";
import { CapaPersonagem } from "@/components/capa-personagem";
import {
  AniListIndisponivel,
  pesquisar,
  pesquisarPersonagens,
  type Midia,
  type Obra,
  type PersonagemAniList,
} from "@/lib/anilist";
import { formatarNota, vocabulario } from "@/lib/exemplar";
import { jaNaLista } from "@/lib/lista";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";
import { exigirUsuario } from "@/lib/sessao";
import { FormularioBuscaAdicionar, type TipoBuscaAdicionar } from "./formulario-busca";

export const metadata: Metadata = { title: "Adicionar" };

export default async function PaginaAdicionar({ searchParams }: PageProps<"/adicionar">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const termo = typeof params.busca === "string" ? params.busca.trim().slice(0, 100) : "";
  const midia: TipoBuscaAdicionar =
    params.midia === "manga" ? "manga" : params.midia === "personagem" ? "personagem" : "anime";

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <h1 className="font-display text-5xl">Adicionar à lista</h1>

      <FormularioBuscaAdicionar termoInicial={termo} midiaInicial={midia} />

      {termo && (
        <Suspense key={`${midia}:${termo}`} fallback={<p className="mt-10 text-lilas">Buscando “{termo}”…</p>}>
          {midia === "personagem" ? (
            <ResultadosPersonagens usuarioId={usuario.id} termo={termo} />
          ) : (
            <Resultados usuarioId={usuario.id} termo={termo} midia={midia} />
          )}
        </Suspense>
      )}

      {midia !== "personagem" && (
        <p className="mt-10 text-lilas">
          Não encontrou, ou é algo fora do catálogo?{" "}
          <Link
            href="/adicionar/manual"
            className="font-semibold text-verde underline underline-offset-4 hover:text-claro"
          >
            Cadastre você mesmo
          </Link>
        </p>
      )}
    </div>
  );
}

async function Resultados({ usuarioId, termo, midia }: { usuarioId: number; termo: string; midia: Midia }) {
  let obras: Obra[];
  try {
    obras = await pesquisar(termo, midia);
  } catch (e) {
    if (!(e instanceof AniListIndisponivel)) throw e;
    return (
      <p role="alert" className="mt-10 text-lg">
        A AniList, de onde vem o catálogo, não respondeu. Busque de novo em instantes ou cadastre o título à mão.
      </p>
    );
  }
  if (obras.length === 0) {
    return <p className="mt-10 text-lg">Nada encontrado para “{termo}”. Tente o nome em inglês ou em japonês.</p>;
  }

  const naLista = await jaNaLista(
    usuarioId,
    obras.map((o) => o.anilistId),
  );

  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
      {obras.map((obra) => {
        const itemId = naLista.get(obra.anilistId);
        const { unidade, unidades } = vocabulario(obra.tipo);
        return (
          <li key={obra.anilistId}>
            <Link
              href={itemId ? `/lista/${itemId}` : `/adicionar/${obra.anilistId}`}
              prefetch={false}
              className="group block"
            >
              <div className="relative">
                <Capa
                  nome={obra.nome}
                  imagem={obra.imagem}
                  sizes="(min-width: 1024px) 165px, (min-width: 640px) 30vw, 45vw"
                  className="w-full"
                />
                {obra.notaGeral !== null && (
                  <span
                    title="Média na AniList"
                    className="absolute right-2 bottom-2 inline-flex items-center gap-1.5 rounded-md bg-roxo/90 px-2 py-0.5 text-sm font-bold tabular-nums text-claro ring-1 ring-roxo-claro/50 backdrop-blur-xs"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-verde">
                      <path d="M8 1.5l2 4.1 4.5.65-3.25 3.17.77 4.48L8 11.78 3.98 13.9l.77-4.48L1.5 6.25l4.5-.65z" />
                    </svg>
                    <span className="sr-only">Média na AniList: </span>
                    {formatarNota(obra.notaGeral)}
                  </span>
                )}
              </div>
              <span className="mt-3 line-clamp-2 font-semibold group-hover:underline">{obra.nome}</span>
              <span className="mt-0.5 block text-sm text-lilas">
                {obra.tipo}
                {obra.lancamento && ` de ${obra.lancamento.slice(0, 4)}`}
                {obra.total && `, ${obra.total} ${obra.total === 1 ? unidade : unidades}`}
              </span>
              {itemId && <span className="mt-0.5 block text-sm font-semibold text-verde">Já está na lista</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

async function ResultadosPersonagens({ usuarioId, termo }: { usuarioId: number; termo: string }) {
  let personagens: PersonagemAniList[];
  try {
    personagens = await pesquisarPersonagens(termo);
  } catch (e) {
    if (!(e instanceof AniListIndisponivel)) throw e;
    return (
      <p role="alert" className="mt-10 text-lg">
        A AniList, de onde vem o catálogo, não respondeu. Busque de novo em instantes.
      </p>
    );
  }
  if (personagens.length === 0) {
    return <p className="mt-10 text-lg">Nenhum personagem encontrado para “{termo}”.</p>;
  }

  const favoritos = await listarPersonagens(usuarioId);
  const favoritosIds = new Set(favoritos.map((p) => p.anilistId));
  const cheio = favoritos.length >= MAXIMO_DE_PERSONAGENS;

  return (
    <>
      <p className="mt-8 text-sm text-lilas">
        Personagens favoritos no perfil:{" "}
        <strong className="text-claro tabular-nums">
          {favoritos.length} de {MAXIMO_DE_PERSONAGENS}
        </strong>
        .{" "}
        <Link href="/perfil/personagens" className="font-semibold text-verde underline-offset-4 hover:underline">
          Gerenciar favoritos
        </Link>
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
        {personagens.map((p) => {
          const favorito = favoritosIds.has(p.anilistId);
          return (
            <li key={p.anilistId} className="flex flex-col">
              <Link href={`/personagens/${p.anilistId}`} className="group block">
                <span className="relative block">
                  <CapaPersonagem
                    nome={p.nome}
                    imagem={p.imagem}
                    sizes="(min-width: 1024px) 165px, (min-width: 640px) 30vw, 45vw"
                    className="w-full"
                  />
                  {favorito && (
                    <span className="absolute top-2 left-2 rounded-sm bg-verde px-2 py-0.5 text-xs font-bold text-roxo">
                      Favorito
                    </span>
                  )}
                </span>
                <span className="mt-2.5 line-clamp-2 font-semibold group-hover:underline">{p.nome}</span>
                {p.obra && <span className="mt-0.5 line-clamp-1 text-sm text-lilas">{p.obra}</span>}
              </Link>
              <div className="mt-auto">
                <BotaoFavoritar anilistId={p.anilistId} nome={p.nome} favorito={favorito} cheio={cheio} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
