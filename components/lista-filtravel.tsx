"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CampoBusca, type ItemBuscaLocal } from "@/components/campo-busca";
import { Capa } from "@/components/capa";
import { Trilha } from "@/components/trilha";
import { useProgresso } from "@/components/use-progresso";
import { pontuarBusca } from "@/lib/busca-aproximada";
import {
  formatarNota,
  situacao,
  SITUACOES,
  textoProgresso,
  TIPOS,
  vocabulario,
  type ExemplarVisivel,
  type Situacao,
} from "@/lib/exemplar";

const ORDENS = {
  recentes: "Última atualização",
  nome: "Nome",
  nota: "Sua nota",
} as const;
type Ordem = keyof typeof ORDENS;

const COMPARAR: Record<Exclude<Ordem, "recentes">, (a: ExemplarVisivel, b: ExemplarVisivel) => number> = {
  nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
  nota: (a, b) => (b.notaDoUser ?? -1) - (a.notaDoUser ?? -1),
};

/** Com `somenteLeitura`, serve para a lista de um amigo: os filtros ficam, os botões e links saem. */
export function ListaFiltravel({
  itens,
  somenteLeitura = false,
}: {
  itens: ExemplarVisivel[];
  somenteLeitura?: boolean;
}) {
  // Os filtros também ficam no endereço, para sobreviver ao voltar do navegador e ao recarregar.
  const params = useSearchParams();
  const [filtros, setFiltros] = useState(() => ({
    busca: params.get("busca") ?? "",
    situacao: params.get("situacao") ?? "",
    tipo: params.get("tipo") ?? "",
    categoria: params.get("categoria") ?? "",
    ordem: params.get("ordem") ?? "",
  }));

  // A ordem de chegada fica fixa enquanto a página está aberta. Sem isso, o "+1" levaria a linha
  // para o topo e o clique seguinte cairia em outro título.
  const [posicao] = useState(() => new Map(itens.map((i, indice) => [i.id, indice])));
  const porChegada = (a: ExemplarVisivel, b: ExemplarVisivel) => (posicao.get(a.id) ?? -1) - (posicao.get(b.id) ?? -1);

  function filtrar(mudanca: Partial<typeof filtros>) {
    const novos = { ...filtros, ...mudanca };
    setFiltros(novos);
    const query = new URLSearchParams(Object.entries(novos).filter(([, v]) => v));
    window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
  }

  const itensBusca = useMemo<ItemBuscaLocal[]>(
    () =>
      itens.map((i) => ({
        id: String(i.id),
        titulo: i.nome,
        subtitulo: `${i.tipo} · ${textoProgresso(i)}`,
        imagem: i.imagem,
        valor: i.nome,
        termos: [i.nome, ...(i.nomeOriginal ? [i.nomeOriginal] : [])],
      })),
    [itens],
  );

  const busca = filtros.busca.trim();
  const semSituacao = itens.filter(
    (i) =>
      (!busca ||
        pontuarBusca(busca, i.nome) > 0 ||
        (i.nomeOriginal !== null && pontuarBusca(busca, i.nomeOriginal) > 0)) &&
      (!filtros.tipo || i.tipo === filtros.tipo) &&
      (!filtros.categoria || i.categorias.includes(filtros.categoria)),
  );
  const visiveis = semSituacao
    .filter((i) => !filtros.situacao || situacao(i) === filtros.situacao)
    .sort(filtros.ordem === "nome" || filtros.ordem === "nota" ? COMPARAR[filtros.ordem] : porChegada);

  const categorias = [...new Set(itens.flatMap((i) => i.categorias))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const situacoes = [["", "Tudo"], ...Object.entries(SITUACOES)] as ["" | Situacao, string][];

  return (
    <>
      <search className="mt-8 grid grid-cols-2 items-center gap-3 md:flex">
        <CampoBusca
          ariaLabel="Procurar na lista"
          placeholder="Procurar pelo nome"
          value={filtros.busca}
          onValueChange={(valor) => filtrar({ busca: valor })}
          itensLocais={itensBusca}
          className="col-span-2 md:min-w-40 md:flex-1"
        />
        <select
          aria-label="Tipo"
          value={filtros.tipo}
          onChange={(e) => filtrar({ tipo: e.target.value })}
          className="campo md:w-auto md:shrink-0"
        >
          <option value="">Tipos</option>
          {TIPOS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Categoria"
          value={filtros.categoria}
          onChange={(e) => filtrar({ categoria: e.target.value })}
          className="campo md:w-auto md:shrink-0"
        >
          <option value="">Categorias</option>
          {categorias.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Ordenar por"
          value={filtros.ordem || "recentes"}
          onChange={(e) => filtrar({ ordem: e.target.value === "recentes" ? "" : e.target.value })}
          className="campo col-span-2 md:w-auto md:shrink-0"
        >
          {Object.entries(ORDENS).map(([valor, nome]) => (
            <option key={valor} value={valor}>
              {valor === "nota" && somenteLeitura ? "Nota" : nome}
            </option>
          ))}
        </select>
      </search>

      <div role="group" aria-label="Situação" className="mt-4 flex flex-wrap items-center gap-2">
        {situacoes.map(([valor, nome]) => {
          const quantos = valor ? semSituacao.filter((i) => situacao(i) === valor).length : semSituacao.length;
          return (
            <button
              key={valor}
              type="button"
              aria-pressed={filtros.situacao === valor}
              onClick={() => filtrar({ situacao: valor })}
              className="min-h-11 shrink-0 rounded-md px-4 font-semibold whitespace-nowrap text-lilas transition-colors hover:bg-roxo-medio aria-pressed:bg-roxo-claro aria-pressed:text-roxo"
            >
              {nome} <span className="font-normal tabular-nums">{quantos}</span>
            </button>
          );
        })}
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-12">
          <p className="text-lg">Nenhum título com esses filtros.</p>
          <button
            type="button"
            className="botao botao-contorno mt-5"
            onClick={() => filtrar({ busca: "", situacao: "", tipo: "", categoria: "", ordem: "" })}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <ul className="mt-6 divide-y-2 divide-roxo-medio">
          {visiveis.map((item) => (
            <Linha key={item.id} item={item} somenteLeitura={somenteLeitura} />
          ))}
        </ul>
      )}
    </>
  );
}

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo", // fixo, para servidor e navegador escreverem a mesma data
});

function Linha({ item, somenteLeitura }: { item: ExemplarVisivel; somenteLeitura: boolean }) {
  const { assistido, concluido, avancar } = useProgresso(item);
  const { unidade, feito } = vocabulario(item.tipo);

  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 py-4 md:flex">
      {/* No celular, os filhos entram direto na grade e a trilha desce para a segunda linha. */}
      <div className="contents md:flex md:min-w-48 md:flex-1 md:items-center md:gap-3">
        <Capa nome={item.nome} imagem={item.imagem} sizes="56px" className="w-14" />
        <div className="min-w-0">
          {somenteLeitura ? (
            <p className="text-lg font-semibold">{item.nome}</p>
          ) : (
            <Link href={`/lista/${item.id}`} className="text-lg font-semibold underline-offset-4 hover:underline">
              {item.nome}
            </Link>
          )}
          <p className="text-sm text-lilas">
            {item.tipo}
            {item.categorias.length > 0 && `: ${item.categorias.slice(0, 3).join(", ").toLowerCase()}`}
          </p>
          <p className="mt-0.5 text-sm text-lilas">Atualizado em {DATA.format(new Date(item.editadoEm))}</p>
        </div>
      </div>

      <div className="col-span-2 col-start-2 row-start-2 md:w-48 md:shrink-0">
        <Trilha assistido={assistido} total={item.total} className="mb-1.5 text-verde" />
        <p className="text-sm font-medium whitespace-nowrap tabular-nums">{textoProgresso({ ...item, assistido })}</p>
      </div>

      <p className={`w-16 shrink-0 text-lilas ${somenteLeitura ? "" : "hidden md:block"}`}>
        {item.notaDoUser !== null && (
          <>
            Nota <strong className="text-claro">{formatarNota(item.notaDoUser)}</strong>
          </>
        )}
      </p>

      {!somenteLeitura && (
        <div className="flex shrink-0 justify-end gap-2 md:w-34">
          {!concluido && (
            <button
              type="button"
              onClick={avancar}
              aria-label={`Marcar ${unidade} ${assistido + 1} de ${item.nome} como ${feito}`}
              className="botao botao-rosa px-4 tabular-nums"
            >
              +1
            </button>
          )}
          <Link
            href={`/lista/${item.id}/editar`}
            aria-label={`Editar ${item.nome}`}
            className="botao botao-contorno hidden px-4 md:inline-flex"
          >
            Editar
          </Link>
        </div>
      )}
    </li>
  );
}
