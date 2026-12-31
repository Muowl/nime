import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Capa } from "@/components/capa";
import { FormularioExemplar } from "@/components/formulario-exemplar";
import { PersonagensDaObra } from "@/components/personagens-da-obra";
import { adicionarDaAniList } from "@/lib/acoes/lista";
import { obterObra } from "@/lib/anilist";
import { formatarNota, IDIOMA } from "@/lib/exemplar";
import { jaNaLista } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Adicionar" };

export default async function PaginaObra({ params }: PageProps<"/adicionar/[id]">) {
  const usuario = await exigirUsuario();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const itemId = (await jaNaLista(usuario.id, [id])).get(id);
  if (itemId) redirect(`/lista/${itemId}`);

  const obra = (await obterObra(id)) ?? notFound();

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 sm:flex-row sm:items-start sm:gap-10 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      <Capa
        nome={obra.nome}
        imagem={obra.imagem}
        prioridade
        sizes="(min-width: 640px) 224px, 160px"
        className="w-40 sm:w-56"
      />
      <div className="min-w-0 sm:flex-1">
        <h1 className="font-display text-4xl leading-tight">{obra.nome}</h1>
        {obra.nomeOriginal && obra.nomeOriginal !== obra.nome && (
          <p lang={IDIOMA[obra.tipo]} className="mt-2 text-lg text-lilas">
            {obra.nomeOriginal}
          </p>
        )}
        <p className="mt-2 text-lilas">
          {obra.tipo}
          {obra.lancamento && ` de ${obra.lancamento.slice(0, 4)}`}
          {obra.categorias.length > 0 && `: ${obra.categorias.join(", ").toLowerCase()}`}
        </p>
        {obra.notaGeral !== null && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-roxo-claro/40 bg-roxo-medio px-2.5 py-1 text-sm font-semibold tabular-nums text-claro">
            <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-verde">
              <path d="M8 1.5l2 4.1 4.5.65-3.25 3.17.77 4.48L8 11.78 3.98 13.9l.77-4.48L1.5 6.25l4.5-.65z" />
            </svg>
            <span>Média na AniList:</span>
            <strong className="text-verde">{formatarNota(obra.notaGeral)}</strong>
          </p>
        )}
        {obra.sinopse && (
          <details className="mt-4 max-w-prose">
            <summary className="font-semibold text-verde">Ler a sinopse</summary>
            <p lang="en" className="mt-2 leading-relaxed whitespace-pre-line text-lilas">
              {obra.sinopse}
            </p>
          </details>
        )}
        <h2 className="mt-10 mb-5 text-2xl font-bold">Onde você está?</h2>
        <FormularioExemplar
          acao={adicionarDaAniList.bind(null, obra.anilistId)}
          obra={{ tipo: obra.tipo, total: obra.total }}
          rotulo="Adicionar à lista"
          voltarPara="/adicionar"
        />
        <Suspense fallback={<p className="mt-10 text-sm text-lilas">Carregando personagens…</p>}>
          <PersonagensDaObra anilistId={obra.anilistId} usuarioId={usuario.id} />
        </Suspense>
      </div>
    </div>
  );
}
