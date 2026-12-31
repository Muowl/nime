import Link from "next/link";
import { Capa } from "@/components/capa";
import { Trilha } from "@/components/trilha";
import { formatarNota, situacao, SITUACOES, textoProgresso, type ExemplarVisivel, type Tipo } from "@/lib/exemplar";

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

function formatarMedia(valor: number) {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
}

type GrupoConfig = {
  tipo: Tipo;
  titulo: string;
  tituloAtualizacoes: string;
  unidadePl: string;
  vazioTexto: string;
};

const GRUPOS: GrupoConfig[] = [
  {
    tipo: "Anime",
    titulo: "Animes",
    tituloAtualizacoes: "Últimas atualizações de animes",
    unidadePl: "Episódios",
    vazioTexto: "Nenhum anime na lista ainda.",
  },
  {
    tipo: "Mangá",
    titulo: "Mangás",
    tituloAtualizacoes: "Últimas atualizações de mangás",
    unidadePl: "Capítulos",
    vazioTexto: "Nenhum mangá na lista ainda.",
  },
  {
    tipo: "Manhwa",
    titulo: "Manhwas",
    tituloAtualizacoes: "Últimas atualizações de manhwas",
    unidadePl: "Capítulos",
    vazioTexto: "Nenhum manhwa na lista ainda.",
  },
  {
    tipo: "Manhua",
    titulo: "Manhuas",
    tituloAtualizacoes: "Últimas atualizações de manhuas",
    unidadePl: "Capítulos",
    vazioTexto: "Nenhum manhua na lista ainda.",
  },
];

function BlocoEstatisticas({
  tipo,
  titulo,
  tituloAtualizacoes,
  unidadePl,
  vazioTexto,
  itens,
  somenteLeitura,
}: GrupoConfig & {
  itens: ExemplarVisivel[];
  somenteLeitura: boolean;
}) {
  const total = itens.length;
  const andamento = itens.filter((i) => situacao(i) === "andamento").length;
  const concluido = itens.filter((i) => situacao(i) === "concluido").length;
  const fila = itens.filter((i) => situacao(i) === "fila").length;
  const unidadesTotal = itens.reduce((soma, i) => soma + i.assistido, 0);
  const avaliados = itens.filter((i) => i.notaDoUser !== null);
  const media =
    avaliados.length > 0 ? avaliados.reduce((soma, i) => soma + (i.notaDoUser ?? 0), 0) / avaliados.length : null;
  const recentes = itens.slice(0, 3);
  const tipoQuery = encodeURIComponent(tipo);
  const linkTipo = `/lista?tipo=${tipoQuery}`;

  const pct = (n: number) => (total > 0 ? `${(n / total) * 100}%` : "0%");

  return (
    <div className="grid gap-6 rounded-md border border-roxo-claro/25 bg-roxo-medio/60 p-5 lg:grid-cols-2 lg:gap-8">
      {/* Estatísticas e barra de status */}
      <div>
        <div className="flex items-baseline justify-between gap-3 border-b border-roxo-claro/25 pb-2">
          <h3 className="text-lg font-bold">{titulo}</h3>
          {!somenteLeitura && (
            <Link href={linkTipo} className="text-sm font-semibold text-verde underline-offset-4 hover:underline">
              Ver na lista
            </Link>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="text-lilas">
            Total: <strong className="text-claro tabular-nums">{total}</strong>
          </span>
          <span className="text-lilas">
            Nota média:{" "}
            <strong className="text-claro tabular-nums">{media === null ? "—" : formatarMedia(media)}</strong>
          </span>
        </div>

        {/* Barra empilhada estilo MAL: verde (andamento), azul (concluídos), lilás (na fila) */}
        <div aria-hidden className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-sm bg-roxo">
          {andamento > 0 && <div className="h-full bg-verde" style={{ width: pct(andamento) }} />}
          {concluido > 0 && <div className="h-full bg-azul" style={{ width: pct(concluido) }} />}
          {fila > 0 && <div className="h-full bg-rosa" style={{ width: pct(fila) }} />}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div className="space-y-2">
            <LinhaStatus
              cor="bg-verde"
              rotulo={SITUACOES.andamento}
              valor={andamento}
              href={!somenteLeitura ? `${linkTipo}&situacao=andamento` : undefined}
            />
            <LinhaStatus
              cor="bg-azul"
              rotulo={SITUACOES.concluido}
              valor={concluido}
              href={!somenteLeitura ? `${linkTipo}&situacao=concluido` : undefined}
            />
            <LinhaStatus
              cor="bg-rosa"
              rotulo={SITUACOES.fila}
              valor={fila}
              href={!somenteLeitura ? `${linkTipo}&situacao=fila` : undefined}
            />
          </div>

          <dl className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-lilas">Títulos</dt>
              <dd className="font-semibold tabular-nums">{total}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-lilas">{unidadePl}</dt>
              <dd className="font-semibold tabular-nums">{unidadesTotal.toLocaleString("pt-BR")}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-lilas">Avaliados</dt>
              <dd className="font-semibold tabular-nums">{avaliados.length}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Últimas atualizações */}
      <div>
        <div className="flex items-baseline justify-between gap-3 border-b border-roxo-claro/25 pb-2">
          <h3 className="text-lg font-bold">{tituloAtualizacoes}</h3>
          {!somenteLeitura && (
            <Link href={linkTipo} className="text-sm font-semibold text-verde underline-offset-4 hover:underline">
              Histórico
            </Link>
          )}
        </div>

        {recentes.length === 0 ? (
          <p className="mt-4 text-sm text-lilas">{vazioTexto}</p>
        ) : (
          <ul className="mt-3 divide-y divide-roxo-claro/15">
            {recentes.map((item) => {
              const conteudo = (
                <div className="flex items-center gap-3 py-2.5">
                  <Capa nome={item.nome} imagem={item.imagem} sizes="44px" className="w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold group-hover:underline">{item.nome}</p>
                    <Trilha assistido={item.assistido} total={item.total} className="mt-1.5 text-verde" />
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-xs text-lilas">
                      <span className="tabular-nums">
                        {textoProgresso(item)}
                        {item.notaDoUser !== null && (
                          <>
                            {" · "}
                            <strong className="text-claro">Nota {formatarNota(item.notaDoUser)}</strong>
                          </>
                        )}
                      </span>
                      <span className="tabular-nums">{DATA.format(new Date(item.editadoEm))}</span>
                    </div>
                  </div>
                </div>
              );

              return (
                <li key={item.id}>
                  {somenteLeitura ? (
                    conteudo
                  ) : (
                    <Link href={`/lista/${item.id}`} className="group block">
                      {conteudo}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function LinhaStatus({
  cor,
  rotulo,
  valor,
  href,
}: {
  cor: string;
  rotulo: string;
  valor: number;
  href?: string;
}) {
  const interno = (
    <span className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-lilas group-hover:text-claro">
        <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${cor}`} />
        {rotulo}
      </span>
      <span className="font-semibold text-claro tabular-nums">{valor}</span>
    </span>
  );

  if (!href) return <div>{interno}</div>;
  return (
    <Link href={href} className="group block">
      {interno}
    </Link>
  );
}

export function EstatisticasPerfil({
  itens,
  somenteLeitura = false,
}: {
  itens: ExemplarVisivel[];
  somenteLeitura?: boolean;
}) {
  return (
    <section aria-labelledby="titulo-estatisticas" className="space-y-5">
      <h2 id="titulo-estatisticas" className="text-2xl font-bold">
        Estatísticas
      </h2>
      {GRUPOS.map((grupo) => (
        <BlocoEstatisticas
          key={grupo.tipo}
          {...grupo}
          itens={itens.filter((i) => i.tipo === grupo.tipo)}
          somenteLeitura={somenteLeitura}
        />
      ))}
    </section>
  );
}
