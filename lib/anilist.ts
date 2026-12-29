import "server-only";
import type { CATEGORIAS, StatusObra, Tipo } from "./exemplar";

// Documentação: https://docs.anilist.co

export type Midia = "anime" | "manga";

export type Obra = {
  anilistId: number;
  midia: Midia;
  tipo: Tipo;
  nome: string;
  nomeOriginal: string | null;
  sinopse: string;
  categorias: string[];
  imagem: string | null;
  total: number | null;
  notaGeral: number | null;
  lancamento: string | null;
  statusObra: StatusObra | null;
};

const GENEROS: Record<string, (typeof CATEGORIAS)[number]> = {
  Action: "Ação",
  Adventure: "Aventura",
  Comedy: "Comédia",
  Drama: "Drama",
  Ecchi: "Ecchi",
  Fantasy: "Fantasia",
  Horror: "Terror",
  "Mahou Shoujo": "Garota mágica",
  Mecha: "Mecha",
  Music: "Música",
  Mystery: "Mistério",
  Psychological: "Psicológico",
  Romance: "Romance",
  "Sci-Fi": "Ficção científica",
  "Slice of Life": "Slice of life",
  Sports: "Esportes",
  Supernatural: "Sobrenatural",
  Thriller: "Suspense",
};

const STATUS: Record<string, StatusObra> = {
  RELEASING: "lancando",
  HIATUS: "hiato",
  NOT_YET_RELEASED: "prevista",
  CANCELLED: "cancelada",
  FINISHED: "finalizada",
};

// Sem `version: 2`, a AniList devolve obras em hiato como se estivessem em lançamento.
const CAMPOS = `
  id type countryOfOrigin episodes chapters averageScore genres status(version: 2)
  title { romaji english native }
  coverImage { extraLarge }
  startDate { year month day }
  description(asHtml: false)`;

type Media = {
  id: number;
  type: "ANIME" | "MANGA";
  countryOfOrigin: string | null;
  episodes: number | null;
  chapters: number | null;
  averageScore: number | null;
  genres: string[];
  status: string | null;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage: { extraLarge: string | null } | null;
  startDate: { year: number | null; month: number | null; day: number | null } | null;
  description: string | null;
};

export class AniListIndisponivel extends Error {}

async function consultar<T>(query: string, variables: Record<string, unknown>): Promise<T | null> {
  let resposta: Response;
  try {
    resposta = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 3600 },
    });
  } catch (causa) {
    throw new AniListIndisponivel("Sem resposta da AniList", { cause: causa });
  }
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new AniListIndisponivel(`AniList respondeu ${resposta.status}`);
  return (await resposta.json()).data;
}

function tipoDe(m: Media): Tipo {
  if (m.type === "ANIME") return "Anime";
  if (m.countryOfOrigin === "KR") return "Manhwa";
  if (m.countryOfOrigin === "CN" || m.countryOfOrigin === "TW") return "Manhua";
  return "Mangá";
}

function dataDe(d: Media["startDate"]) {
  if (!d?.year) return null;
  const partes = [d.year, d.month, d.month ? d.day : null].filter((p) => p !== null);
  return partes.map((p) => String(p).padStart(2, "0")).join("-");
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#039": "'", nbsp: " " };

function textoPuro(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#039|nbsp);/g, (_, e: string) => ENTIDADES[e])
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function paraObra(m: Media): Obra {
  return {
    anilistId: m.id,
    midia: m.type === "ANIME" ? "anime" : "manga",
    tipo: tipoDe(m),
    nome: m.title.english ?? m.title.romaji ?? m.title.native ?? "Sem título",
    nomeOriginal: m.title.native,
    sinopse: textoPuro(m.description ?? ""),
    categorias: m.genres.flatMap((g) => GENEROS[g] ?? []),
    imagem: m.coverImage?.extraLarge ?? null,
    total: m.episodes ?? m.chapters,
    notaGeral: m.averageScore === null ? null : m.averageScore / 10,
    lancamento: dataDe(m.startDate),
    statusObra: STATUS[m.status ?? ""] ?? null,
  };
}

export async function pesquisar(termo: string, midia: Midia): Promise<Obra[]> {
  const dados = await consultar<{ Page: { media: Media[] } }>(
    `query ($termo: String, $tipo: MediaType) {
      Page(perPage: 18) {
        media(search: $termo, type: $tipo, isAdult: false, format_not: NOVEL, sort: SEARCH_MATCH) { ${CAMPOS} }
      }
    }`,
    { termo, tipo: midia.toUpperCase() },
  );
  return dados?.Page.media.map(paraObra) ?? [];
}

export async function obterObra(id: number): Promise<Obra | null> {
  const dados = await consultar<{ Media: Media | null }>(
    `query ($id: Int) { Media(id: $id, isAdult: false) { ${CAMPOS} } }`,
    { id },
  );
  return dados?.Media ? paraObra(dados.Media) : null;
}
