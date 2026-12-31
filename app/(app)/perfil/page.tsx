import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Capa } from "@/components/capa";
import { ContadorPedidos } from "@/components/contador-pedidos";
import { EstatisticasPerfil } from "@/components/estatisticas-perfil";
import { sair } from "@/lib/acoes/conta";
import { avataresDosFavoritos, urlAvatar } from "@/lib/avatares";
import { MAXIMO_DE_DESTAQUES } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";
import { listarConexoes } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";
import { SeletorAvatar } from "./seletor-avatar";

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
  const pedidos = conexoes.filter((p) => p.relacao === "recebida").length;

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="grid items-start gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10">
        {/* Coluna lateral esquerda (estilo MyAnimeList): avatar, identidade, atalhos e amigos */}
        <aside className="space-y-6 rounded-md border border-roxo-claro/25 bg-roxo-medio/50 p-5">
          <div className="flex flex-col items-center text-center">
            <SeletorAvatar avatar={usuario.avatar} favoritos={avataresDosFavoritos(personagens)} />
            <h1 className="mt-4 font-display text-3xl leading-tight">{usuario.nome}</h1>
            <p className="mt-1 text-base text-lilas">@{usuario.username}</p>
            <p className="mt-2 break-all text-sm text-lilas/85">{usuario.email}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link href="/lista?tipo=Anime" className="botao botao-contorno min-h-10 px-3 py-1.5 text-sm">
              Animes
            </Link>
            <Link href="/lista" className="botao botao-contorno min-h-10 px-3 py-1.5 text-sm">
              Lista geral
            </Link>
          </div>

          <div className="space-y-2 border-t border-roxo-claro/20 pt-4">
            <Link href="/perfil/editar" className="botao botao-rosa w-full">
              Editar perfil
            </Link>
            <Link href="/pessoas" className="botao botao-contorno w-full">
              Pessoas
              <ContadorPedidos total={pedidos} />
            </Link>
            <form action={sair}>
              <button className="botao w-full text-lilas underline-offset-4 hover:bg-roxo hover:text-claro">
                Sair
              </button>
            </form>
          </div>

          <section aria-labelledby="titulo-amigos" className="border-t border-roxo-claro/20 pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="titulo-amigos" className="font-bold">
                Amigos <span className="font-normal text-lilas tabular-nums">({amigos.length})</span>
              </h2>
              <Link href="/pessoas" className="text-sm font-semibold text-verde underline-offset-4 hover:underline">
                Ver todos
              </Link>
            </div>
            {amigos.length > 0 ? (
              <ul className="mt-3 grid grid-cols-4 gap-2">
                {amigos.slice(0, 8).map((amigo) => (
                  <li key={amigo.id}>
                    <Link
                      href={`/pessoas/${amigo.arroba}`}
                      title={`${amigo.nome} (@${amigo.arroba})`}
                      className="group block text-center"
                    >
                      <Image
                        src={urlAvatar(amigo.avatar)}
                        alt={amigo.nome}
                        width={56}
                        height={56}
                        className="aspect-square w-full rounded-full border-2 border-transparent object-cover object-rosto transition-colors group-hover:border-verde"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-lilas">
                Nenhum amigo ainda. Busque pelo @ em{" "}
                <Link href="/pessoas" className="font-semibold text-verde underline-offset-4 hover:underline">
                  Pessoas
                </Link>
                .
              </p>
            )}
          </section>
        </aside>

        {/* Coluna principal direita: Bio + Em destaque no topo e Estatísticas + Últimas atualizações abaixo */}
        <div className="min-w-0 space-y-8">
          {usuario.bio && (
            <section
              aria-label="Bio"
              className="rounded-md border border-roxo-claro/25 bg-roxo-medio/60 p-5"
            >
              <h2 className="text-sm font-bold tracking-wide text-lilas uppercase">Sobre</h2>
              <p className="mt-2 max-w-prose text-base leading-relaxed whitespace-pre-line">{usuario.bio}</p>
            </section>
          )}

          <section
            aria-labelledby="titulo-destaques"
            className="rounded-md border border-roxo-claro/25 bg-roxo-medio/60 p-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-roxo-claro/25 pb-2">
              <h2 id="titulo-destaques" className="text-2xl font-bold">
                Em destaque
              </h2>
              {destaques.length > 0 && (
                <Link
                  href="/perfil/destaques"
                  aria-label="Trocar animes em destaque"
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-verde underline-offset-4 hover:underline"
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
                <p className="text-lilas">Mostre aqui até {MAXIMO_DE_DESTAQUES} animes da sua lista.</p>
                <Link href="/perfil/destaques" className="botao botao-contorno">
                  Escolher animes
                </Link>
              </div>
            )}
          </section>

          <section
            aria-labelledby="titulo-personagens"
            className="rounded-md border border-roxo-claro/25 bg-roxo-medio/60 p-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-roxo-claro/25 pb-2">
              <h2 id="titulo-personagens" className="text-2xl font-bold">
                Personagens favoritos
              </h2>
              {personagens.length > 0 && (
                <Link
                  href="/perfil/personagens"
                  aria-label="Trocar personagens favoritos"
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-verde underline-offset-4 hover:underline"
                >
                  Trocar
                </Link>
              )}
            </div>
            {personagens.length > 0 ? (
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
                {personagens.map((p) => (
                  <li key={p.anilistId}>
                    <Capa
                      nome={p.nome}
                      imagem={p.imagem}
                      sizes="(min-width: 640px) 150px, 30vw"
                      className="w-full"
                    />
                    <span className="mt-2 line-clamp-2 text-sm font-semibold">{p.nome}</span>
                    {p.obra && <span className="mt-0.5 line-clamp-1 text-xs text-lilas">{p.obra}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-lilas">Mostre aqui até {MAXIMO_DE_PERSONAGENS} personagens favoritos.</p>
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
