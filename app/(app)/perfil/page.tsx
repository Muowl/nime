import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Capa } from "@/components/capa";
import { CapaPersonagem } from "@/components/capa-personagem";
import { EstatisticasPerfil } from "@/components/estatisticas-perfil";
import { sair } from "@/lib/acoes/conta";
import { avataresDosFavoritos, urlAvatar } from "@/lib/avatares";
import { MAXIMO_DE_DESTAQUES } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";
import { listarConexoes } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";
import { temaAtual } from "@/lib/tema-atual";
import { SeletorAvatar } from "./seletor-avatar";
import { SeletorTema } from "./seletor-tema";

export const metadata: Metadata = { title: "Perfil" };

export default async function PaginaPerfil() {
  const usuario = await exigirUsuario();
  const [itens, conexoes, personagens] = await Promise.all([
    listar(usuario.id),
    listarConexoes(usuario.id),
    listarPersonagens(usuario.id),
  ]);
  const destaques = itens.filter((i) => i.destaque !== null).sort((a, b) => a.destaque! - b.destaque!);
  const amigos = conexoes.filter((p) => p.relacao === "amigos");

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10">
        {/* Coluna lateral esquerda (estilo MyAnimeList): avatar, identidade e amigos */}
        <aside className="space-y-6 rounded-md border border-borda/25 bg-elevado/50 p-5">
          <div className="flex flex-col items-center text-center">
            <SeletorAvatar avatar={usuario.avatar} favoritos={avataresDosFavoritos(personagens)} />
            <h1 className="mt-4 font-display text-3xl leading-tight">{usuario.nome}</h1>
            <p className="mt-1 text-base text-suave">@{usuario.username}</p>
            <p className="mt-2 break-all text-sm text-suave/85">{usuario.email}</p>
          </div>

          <div className="flex items-center justify-center gap-2">
            <Link href="/perfil/editar" className="botao botao-rosa lg:flex-1">
              Editar perfil
            </Link>
            <form action={sair}>
              <button className="botao px-4 text-suave hover:bg-rebaixo hover:text-texto">Sair</button>
            </form>
          </div>

          <section aria-labelledby="titulo-amigos" className="border-t border-borda/20 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="titulo-amigos" className="font-bold">
                Amigos <span className="font-normal text-suave tabular-nums">({amigos.length})</span>
              </h2>
              <Link
                href="/pessoas"
                className="inline-flex min-h-10 items-center text-sm font-semibold text-link underline-offset-4 hover:underline"
              >
                Ver todos
              </Link>
            </div>
            {amigos.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-3 lg:grid lg:grid-cols-[repeat(3,4rem)] lg:justify-between">
                {amigos.slice(0, 9).map((amigo) => (
                  <li key={amigo.id}>
                    <Link
                      href={`/pessoas/${amigo.arroba}`}
                      title={`${amigo.nome} (@${amigo.arroba})`}
                      className="group block"
                    >
                      <Image
                        src={urlAvatar(amigo.avatar)}
                        alt={amigo.nome}
                        width={64}
                        height={64}
                        className="size-18 rounded-full border-2 border-transparent object-cover object-rosto transition-colors group-hover:border-progresso lg:size-16"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-suave">
                Nenhum amigo ainda. Busque pelo @ em{" "}
                <Link href="/pessoas" className="font-semibold text-link underline-offset-4 hover:underline">
                  Pessoas
                </Link>
                .
              </p>
            )}
          </section>

          <section aria-labelledby="titulo-tema" className="border-t border-borda/20 pt-4">
            <h2 id="titulo-tema" className="font-bold">
              Tema
            </h2>
            <SeletorTema inicial={await temaAtual()} />
          </section>
        </aside>

        {/* Coluna principal direita: Bio + Em destaque no topo e Estatísticas + Últimas atualizações abaixo */}
        <div className="min-w-0 space-y-8">
          {usuario.bio && (
            <section
              aria-label="Bio"
              className="rounded-md border border-borda/25 bg-elevado/60 p-5"
            >
              <h2 className="text-sm font-bold tracking-wide text-suave uppercase">Sobre</h2>
              <p className="mt-2 max-w-prose text-base leading-relaxed whitespace-pre-line">{usuario.bio}</p>
            </section>
          )}

          <section
            aria-labelledby="titulo-destaques"
            className="rounded-md border border-borda/25 bg-elevado/60 p-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-borda/25 pb-2">
              <h2 id="titulo-destaques" className="text-2xl font-bold">
                Em destaque
              </h2>
              {destaques.length > 0 && (
                <Link
                  href="/perfil/destaques"
                  aria-label="Trocar animes em destaque"
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-link underline-offset-4 hover:underline"
                >
                  Trocar
                </Link>
              )}
            </div>
            {destaques.length > 0 ? (
              <ul className="mt-4 grid max-w-xl grid-cols-3 gap-3 sm:gap-5">
                {destaques.map((item) => (
                  <li key={item.id}>
                    <Link href={`/lista/${item.id}`} className="group block">
                      <Capa
                        nome={item.nome}
                        imagem={item.imagem}
                        sizes="(min-width: 640px) 180px, 30vw"
                        className="w-full"
                      />
                      <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline sm:text-base">
                        {item.nome}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-suave">Mostre aqui até {MAXIMO_DE_DESTAQUES} animes da sua lista.</p>
                <Link href="/perfil/destaques" className="botao botao-contorno">
                  Escolher animes
                </Link>
              </div>
            )}
          </section>

          <section
            aria-labelledby="titulo-personagens"
            className="rounded-md border border-borda/25 bg-elevado/60 p-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-borda/25 pb-2">
              <h2 id="titulo-personagens" className="text-2xl font-bold">
                Personagens favoritos
              </h2>
              {personagens.length > 0 && (
                <Link
                  href="/perfil/personagens"
                  aria-label="Trocar personagens favoritos"
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-link underline-offset-4 hover:underline"
                >
                  Trocar
                </Link>
              )}
            </div>
            {personagens.length > 0 ? (
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
                {personagens.map((p) => (
                  <li key={p.anilistId}>
                    <Link href={`/personagens/${p.anilistId}`} className="group block">
                      <CapaPersonagem
                        nome={p.nome}
                        imagem={p.imagem}
                        sizes="(min-width: 640px) 150px, 30vw"
                        className="w-full"
                      />
                      <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline">{p.nome}</span>
                      {p.obra && <span className="mt-0.5 line-clamp-1 text-xs text-suave">{p.obra}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-suave">Mostre aqui até {MAXIMO_DE_PERSONAGENS} personagens favoritos.</p>
                <Link href="/perfil/personagens" className="botao botao-contorno">
                  Escolher personagens
                </Link>
              </div>
            )}
          </section>

          <EstatisticasPerfil itens={itens} />
        </div>
      </div>
    </div>
  );
}
