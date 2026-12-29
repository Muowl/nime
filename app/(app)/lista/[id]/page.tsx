import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Capa } from "@/components/capa";
import { formatarNota, IDIOMA } from "@/lib/exemplar";
import { buscarNaLista } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { ControleProgresso } from "./controle-progresso";
import { Remover } from "./remover";

async function carregar(params: PageProps<"/lista/[id]">["params"]) {
  const usuario = await exigirUsuario();
  return (await buscarNaLista(usuario.id, Number((await params).id))) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/lista/[id]">): Promise<Metadata> {
  return { title: (await carregar(params)).nome };
}

export default async function PaginaItem({ params }: PageProps<"/lista/[id]">) {
  const item = await carregar(params);

  return (
    <article className="mx-auto grid max-w-6xl gap-x-12 gap-y-8 px-5 pt-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:pt-12">
      <Capa
        nome={item.nome}
        imagem={item.imagem}
        prioridade
        sizes="(min-width: 1024px) 304px, (min-width: 768px) 240px, 160px"
        className="w-40 self-start md:w-full"
      />

      <div>
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">{item.nome}</h1>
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
