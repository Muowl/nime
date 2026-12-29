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
  editadoEm: string;
  /** Posição entre os destaques do perfil, a partir de 1. */
  destaque: number | null;
};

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

export function textoProgresso({ tipo, assistido, total }: Progresso & { tipo: Tipo }) {
  const { feito, feitos } = vocabulario(tipo);
  if (total !== null) return `${assistido} de ${total} ${feitos}`;
  return `${assistido} ${assistido === 1 ? feito : feitos} · em lançamento`;
}

/** Idioma do título original, para o leitor de tela e a fonte certa. */
export const IDIOMA: Record<Tipo, string> = {
  Anime: "ja",
  Mangá: "ja",
  Manhwa: "ko",
  Manhua: "zh",
};

export const formatarNota = (nota: number) => nota.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
