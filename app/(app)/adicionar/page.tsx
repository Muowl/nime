import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Capa } from "@/components/capa";
import { AniListIndisponivel, pesquisar, type Midia, type Obra } from "@/lib/anilist";
import { vocabulario } from "@/lib/exemplar";
import { jaNaLista } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { BotaoBuscar } from "./botao-buscar";

export const metadata: Metadata = { title: "Adicionar" };

const MIDIAS: [Midia, string][] = [
  ["anime", "Anime"],
  ["manga", "Mangá, manhwa e manhua"],
];

export default async function PaginaAdicionar({ searchParams }: PageProps<"/adicionar">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const termo = typeof params.busca === "string" ? params.busca.trim().slice(0, 100) : "";
  const midia: Midia = params.midia === "manga" ? "manga" : "anime";

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
      <h1 className="font-display text-4xl sm:text-5xl">Adicionar à lista</h1>

      <Form action="/adicionar" className="mt-8 max-w-2xl">
        <div className="flex gap-3">
          <input
            type="search"
            name="busca"
            aria-label="Nome do título"
            placeholder="Nome do título"
            defaultValue={termo}
            required
            className="campo"
          />
          <BotaoBuscar />
        </div>
        <fieldset className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <legend className="sr-only">O que procurar</legend>
          {MIDIAS.map(([valor, nome]) => (
            <label key={valor} className="flex min-h-11 items-center gap-2.5">
              <input
                type="radio"
                name="midia"
                value={valor}
                defaultChecked={midia === valor}
                className="marca"
              />
              {nome}
            </label>
          ))}
        </fieldset>
      </Form>

      {termo && (
        <Suspense key={`${midia}:${termo}`} fallback={<p className="mt-10 text-lilas">Buscando “{termo}”…</p>}>
          <Resultados usuarioId={usuario.id} termo={termo} midia={midia} />
        </Suspense>
      )}

      <p className="mt-10 text-lilas">
        Não encontrou, ou é algo fora do catálogo?{" "}
        <Link
          href="/adicionar/manual"
          className="font-semibold text-verde underline underline-offset-4 hover:text-claro"
        >
          Cadastre você mesmo
        </Link>
      </p>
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
    <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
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
              <Capa
                nome={obra.nome}
                imagem={obra.imagem}
                sizes="(min-width: 1024px) 165px, (min-width: 640px) 30vw, 45vw"
                className="w-full"
              />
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
