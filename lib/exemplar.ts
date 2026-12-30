// Tipos e regras da lista, usados tanto no servidor quanto no navegador.

export const TIPOS = ["Anime", "Mangá", "Manhwa", "Manhua"] as const;
export type Tipo = (typeof TIPOS)[number];

export const CATEGORIAS = [
  "Ação",
  "Aventura",
  "Comédia",
  "Drama",
  "Ecchi",
  "Esportes",
  "Fantasia",
  "Ficção científica",
  "Garota mágica",
  "Mecha",
  "Mistério",
  "Música",
  "Psicológico",
  "Romance",
  "Slice of life",
  "Sobrenatural",
  "Suspense",
  "Terror",
] as const;

/** Em que pé está a publicação da obra, segundo a AniList. */
export type StatusObra = "lancando" | "hiato" | "prevista" | "cancelada" | "finalizada";

export type Exemplar = {
  id: number;
  anilistId: number | null;
  tipo: Tipo;
  nome: string;
  nomeOriginal: string | null;
  sinopse: string;
  categorias: string[];
  imagem: string | null;
  total: number | null;
  assistido: number;
  notaGeral: number | null;
  notaDoUser: number | null;
  notas: string;
  lancamento: string | null;
  /** Nulo quando o item foi cadastrado à mão. */
  statusObra: StatusObra | null;
  editadoEm: string;
  /** Posição entre os destaques do perfil, a partir de 1. */
  destaque: number | null;
};

/** Um item da lista sem as anotações, que são só de quem escreveu. */
export type ExemplarVisivel = Omit<Exemplar, "notas">;

/** O banco também limita: ver `destaque` em tabelas.sql. */
export const MAXIMO_DE_DESTAQUES = 3;

export type Situacao = "andamento" | "fila" | "concluido";

export const SITUACOES: Record<Situacao, string> = {
  andamento: "Em andamento",
  fila: "Na fila",
  concluido: "Concluídos",
};

type Progresso = Pick<Exemplar, "assistido" | "total">;

export function situacao({ assistido, total }: Progresso): Situacao {
  if (total !== null && assistido >= total) return "concluido";
  return assistido === 0 ? "fila" : "andamento";
}

/** Anime tem episódio e se assiste; o resto tem capítulo e se lê. */
export function vocabulario(tipo: Tipo) {
  return tipo === "Anime"
    ? { unidade: "episódio", unidades: "episódios", feito: "visto", feitos: "vistos" }
    : { unidade: "capítulo", unidades: "capítulos", feito: "lido", feitos: "lidos" };
}

type Publicacao = Pick<Exemplar, "anilistId" | "statusObra" | "lancamento" | "assistido">;

/**
 * O status é o de quando o título foi adicionado, então uma estreia prevista só vale até a data dela.
 * Datas incompletas (só o ano, por exemplo) deixam de valer assim que o período começa.
 */
export function aindaNaoLancada({ statusObra, lancamento, assistido }: Publicacao) {
  if (statusObra !== "prevista" || assistido > 0) return false;
  return lancamento === null || lancamento > new Date().toISOString().slice(0, lancamento.length);
}

/** O que explica a falta do total, ou nulo quando não dá para afirmar nada. */
function rotuloDaObra(item: Publicacao) {
  // No cadastro à mão, o formulário pede para deixar o total em branco só se ainda está em lançamento.
  if (item.anilistId === null || item.statusObra === "lancando") return "em lançamento";
  if (item.statusObra === "hiato") return "em hiato";
  if (item.statusObra === "cancelada") return "cancelado";
  return aindaNaoLancada(item) ? "ainda não lançado" : null;
}

export function textoProgresso(item: Publicacao & Progresso & { tipo: Tipo }) {
  const { assistido, total } = item;
  const { feito, feitos } = vocabulario(item.tipo);
  if (total !== null) return `${assistido} de ${total} ${feitos}`;
  const rotulo = rotuloDaObra(item);
  return `${assistido} ${assistido === 1 ? feito : feitos}${rotulo ? ` · ${rotulo}` : ""}`;
}

/** Idioma do título original, para o leitor de tela e a fonte certa. */
export const IDIOMA: Record<Tipo, string> = {
  Anime: "ja",
  Mangá: "ja",
  Manhwa: "ko",
  Manhua: "zh",
};

export const formatarNota = (nota: number) => nota.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
