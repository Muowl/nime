import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Capa } from "@/components/capa";
import { FormularioExemplar } from "@/components/formulario-exemplar";
import { adicionarDaAniList } from "@/lib/acoes/lista";
import { obterObra } from "@/lib/anilist";
import { IDIOMA } from "@/lib/exemplar";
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
    <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-8 px-5 pt-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:pt-12">
      <Capa
        nome={obra.nome}
        imagem={obra.imagem}
        prioridade
        sizes="(min-width: 1024px) 304px, (min-width: 768px) 240px, 160px"
        className="w-40 self-start md:w-full"
      />
      <div>
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">{obra.nome}</h1>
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
      </div>
    </div>
  );
}
