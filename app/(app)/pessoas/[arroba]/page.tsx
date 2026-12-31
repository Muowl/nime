import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { AcoesAmizade } from "@/components/acoes-amizade";
import { Capa } from "@/components/capa";
import { CapaPersonagem } from "@/components/capa-personagem";
import { EstatisticasPerfil } from "@/components/estatisticas-perfil";
import { ListaFiltravel } from "@/components/lista-filtravel";
import { limparArroba } from "@/lib/arroba";
import { urlAvatar } from "@/lib/avatares";
import { listarDeAmigo } from "@/lib/lista";
import { listarPersonagens } from "@/lib/personagens";
import { obterPessoa } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";
import { Desfazer } from "./desfazer";

/** Aceita /pessoas/fulano e /pessoas/@fulano. Guardado por requisição, porque o título também usa. */
const carregar = cache(async (parametro: string) => {
  const usuario = await exigirUsuario();
  const arroba = limparArroba(parametro.replace(/^%40/, "@"));
  const pessoa = (await obterPessoa(usuario.id, arroba)) ?? notFound();
  return { usuario, pessoa };
});

export async function generateMetadata({ params }: PageProps<"/pessoas/[arroba]">): Promise<Metadata> {
  const { pessoa } = await carregar((await params).arroba);
  return { title: `${pessoa.nome} (@${pessoa.arroba})` };
}

export default async function PaginaPessoa({ params }: PageProps<"/pessoas/[arroba]">) {
  const { usuario, pessoa } = await carregar((await params).arroba);
  if (pessoa.relacao === "voce") redirect("/perfil");

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
        <Image
          src={urlAvatar(pessoa.avatar)}
          alt=""
          width={176}
          height={176}
          className="size-44 shrink-0 rounded-full object-cover object-rosto"
        />
        <div className="min-w-0">
          <h1 className="font-display text-5xl">{pessoa.nome}</h1>
          <p className="mt-2 text-lg text-suave">@{pessoa.arroba}</p>
          {pessoa.bio && <p className="mt-5 max-w-prose text-lg">{pessoa.bio}</p>}
          <div className="mt-6">
            {pessoa.relacao === "amigos" ? (
              <Desfazer id={pessoa.id} nome={pessoa.nome} />
            ) : (
              <AcoesAmizade pessoa={pessoa} />
            )}
          </div>
        </div>
      </div>

      {pessoa.relacao === "amigos" ? (
        <ListaDoAmigo euId={usuario.id} amigoId={pessoa.id} nome={pessoa.nome} />
      ) : (
        <p className="mt-10 text-lg text-suave">A lista de {pessoa.nome} aparece aqui quando vocês forem amigos.</p>
      )}
    </div>
  );
}

async function ListaDoAmigo({ euId, amigoId, nome }: { euId: number; amigoId: number; nome: string }) {
  const [itens, personagens] = await Promise.all([listarDeAmigo(euId, amigoId), listarPersonagens(amigoId)]);
  const destaques = itens.filter((i) => i.destaque !== null).sort((a, b) => a.destaque! - b.destaque!);
  if (itens.length === 0 && personagens.length === 0) {
    return <p className="mt-10 text-lg text-suave">{nome} ainda não adicionou nada à lista.</p>;
  }

  return (
    <>
      {destaques.length > 0 && (
        <section className="mt-10 max-w-xl">
          <h2 className="text-2xl font-bold">Em destaque</h2>
          <ul className="mt-3 grid grid-cols-3 gap-3 sm:gap-4">
            {destaques.map((item) => (
              <li key={item.id}>
                <Capa nome={item.nome} imagem={item.imagem} sizes="(min-width: 640px) 180px, 30vw" className="w-full" />
                <span className="mt-2 line-clamp-2 text-sm font-semibold sm:text-base">{item.nome}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {personagens.length > 0 && (
        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl font-bold">Personagens favoritos</h2>
          <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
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
        </section>
      )}
      {itens.length > 0 && (
        <>
          <div className="mt-10">
            <EstatisticasPerfil itens={itens} somenteLeitura />
          </div>
          <section className="mt-12">
            <h2 className="text-2xl font-bold">Lista</h2>
            <ListaFiltravel itens={itens} somenteLeitura />
          </section>
        </>
      )}
    </>
  );
}
