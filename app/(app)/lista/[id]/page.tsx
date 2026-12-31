import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Capa } from "@/components/capa";
import { PersonagensDaObra } from "@/components/personagens-da-obra";
import { formatarNota, IDIOMA } from "@/lib/exemplar";
import { buscarNaLista } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { ControleProgresso } from "./controle-progresso";
import { Remover } from "./remover";

async function carregar(params: PageProps<"/lista/[id]">["params"]) {
  const usuario = await exigirUsuario();
  const item = (await buscarNaLista(usuario.id, Number((await params).id))) ?? notFound();
  return { usuario, item };
}

export async function generateMetadata({ params }: PageProps<"/lista/[id]">): Promise<Metadata> {
  return { title: (await carregar(params)).item.nome };
}

export default async function PaginaItem({ params }: PageProps<"/lista/[id]">) {
  const { usuario, item } = await carregar(params);

  return (
    <article className="flex flex-col gap-6 px-4 pt-6 sm:flex-row sm:items-start sm:gap-10 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      <Capa
        nome={item.nome}
        imagem={item.imagem}
        prioridade
        sizes="(min-width: 640px) 224px, 160px"
        className="w-40 sm:w-56"
      />

      <div className="min-w-0 sm:flex-1">
        <h1 className="font-display text-4xl leading-tight">{item.nome}</h1>
        {item.nomeOriginal && item.nomeOriginal !== item.nome && (
          <p lang={IDIOMA[item.tipo]} className="mt-2 text-lg text-lilas">
            {item.nomeOriginal}
          </p>
        )}
        <p className="mt-2 text-lilas">
          {item.tipo}
          {item.lancamento && ` de ${item.lancamento.slice(0, 4)}`}
        </p>

        <ControleProgresso item={item} />

        <dl className="mt-10 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-4">
          <dt className="font-semibold">Sua nota</dt>
          <dd>{item.notaDoUser === null ? <span className="text-lilas">Sem nota</span> : formatarNota(item.notaDoUser)}</dd>
          {item.notaGeral !== null && (
            <>
              <dt className="font-semibold">Média na AniList</dt>
              <dd>{formatarNota(item.notaGeral)}</dd>
            </>
          )}
          {item.categorias.length > 0 && (
            <>
              <dt className="font-semibold">Categorias</dt>
              <dd>{item.categorias.join(", ")}</dd>
            </>
          )}
          {item.notas && (
            <>
              <dt className="font-semibold">Anotações</dt>
              <dd className="max-w-prose whitespace-pre-line">{item.notas}</dd>
            </>
          )}
        </dl>

        {item.sinopse && (
          <section className="mt-10">
            <h2 className="text-xl font-bold">Sinopse</h2>
            <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-lilas">{item.sinopse}</p>
          </section>
        )}

        {item.anilistId !== null && (
          <Suspense fallback={<p className="mt-10 text-sm text-lilas">Carregando personagens…</p>}>
            <PersonagensDaObra anilistId={item.anilistId} usuarioId={usuario.id} />
          </Suspense>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/lista/${item.id}/editar`} className="botao botao-contorno">
            Editar
          </Link>
          <Remover id={item.id} nome={item.nome} />
        </div>
      </div>
    </article>
  );
}
