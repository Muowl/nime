import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { BotaoBuscar } from "@/components/botao-buscar";
import { BotaoFavoritar } from "@/components/botao-favoritar";
import { CampoBusca } from "@/components/campo-busca";
import { CapaPersonagem } from "@/components/capa-personagem";
import { AniListIndisponivel, pesquisarPersonagens, type PersonagemAniList } from "@/lib/anilist";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Personagens favoritos" };

export default async function PaginaPersonagens({ searchParams }: PageProps<"/perfil/personagens">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const termo = typeof params.busca === "string" ? params.busca.trim().slice(0, 100) : "";
  const favoritos = await listarPersonagens(usuario.id);
  const favoritosIds = new Set(favoritos.map((p) => p.anilistId));
  const cheio = favoritos.length >= MAXIMO_DE_PERSONAGENS;

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Personagens favoritos</h1>
          <p className="mt-3 text-lg text-lilas">
            Busque personagens na AniList e escolha até {MAXIMO_DE_PERSONAGENS} para mostrar no seu perfil.
          </p>
        </div>
        <Link href="/perfil" className="botao botao-contorno">
          Voltar ao perfil
        </Link>
      </div>

      <section aria-labelledby="titulo-escolhidos" className="mt-8 rounded-md border border-roxo-claro/25 bg-roxo-medio/50 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="titulo-escolhidos" className="text-xl font-bold">
            Seus favoritos{" "}
            <span className="font-normal text-lilas tabular-nums">
              ({favoritos.length} de {MAXIMO_DE_PERSONAGENS})
            </span>
          </h2>
          {cheio && <span className="text-sm text-lilas">Para trocar, remova um personagem primeiro.</span>}
        </div>

        {favoritos.length === 0 ? (
          <p className="mt-3 text-lilas">Nenhum personagem escolhido ainda. Use a busca abaixo para adicionar.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {favoritos.map((p) => (
              <li key={p.anilistId} className="flex flex-col">
                <Link href={`/personagens/${p.anilistId}`} className="group block">
                  <CapaPersonagem
                    nome={p.nome}
                    imagem={p.imagem}
                    sizes="(min-width: 768px) 160px, 30vw"
                    className="w-full"
                  />
                  <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline">{p.nome}</span>
                  {p.obra && <span className="mt-0.5 line-clamp-1 text-xs text-lilas">{p.obra}</span>}
                </Link>
                <div className="mt-auto">
                  <BotaoFavoritar anilistId={p.anilistId} nome={p.nome} favorito cheio={cheio} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Form action="/perfil/personagens" className="mt-8 flex max-w-2xl gap-3">
        <CampoBusca
          key={termo}
          name="busca"
          ariaLabel="Nome do personagem"
          placeholder="Nome do personagem (ex.: Frieren, Killua, Sung Jinwoo)"
          defaultValue={termo}
          tipoRemoto="personagem"
          enviarAoEscolher
          required
          className="flex-1"
        />
        <BotaoBuscar />
      </Form>

      {termo && (
        <Suspense key={termo} fallback={<p className="mt-8 text-lilas">Buscando “{termo}”…</p>}>
          <Resultados termo={termo} favoritosIds={favoritosIds} cheio={cheio} />
        </Suspense>
      )}
    </div>
  );
}

async function Resultados({
  termo,
  favoritosIds,
  cheio,
}: {
  termo: string;
  favoritosIds: Set<number>;
  cheio: boolean;
}) {
  let personagens: PersonagemAniList[];
  try {
    personagens = await pesquisarPersonagens(termo);
  } catch (e) {
    if (!(e instanceof AniListIndisponivel)) throw e;
    return (
      <p role="alert" className="mt-8 text-lg">
        A AniList não respondeu. Tente buscar novamente em instantes.
      </p>
    );
  }

  if (personagens.length === 0) {
    return <p className="mt-8 text-lg">Nenhum personagem encontrado para “{termo}”.</p>;
  }

  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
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
  );
}
