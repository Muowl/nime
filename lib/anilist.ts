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

function tipoDe(m: Pick<Media, "type" | "countryOfOrigin">): Tipo {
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

export type PersonagemAniList = {
  anilistId: number;
  nome: string;
  nomeOriginal: string | null;
  imagem: string | null;
  obra: string | null;
};

const CAMPOS_PERSONAGEM = `
  id
  name { full native }
  image { large }
  media(sort: POPULARITY_DESC, perPage: 1) {
    nodes { title { english romaji native } }
  }`;

type Character = {
  id: number;
  name: { full: string | null; native: string | null } | null;
  image: { large: string | null } | null;
  media: { nodes: { title: { english: string | null; romaji: string | null; native: string | null } | null }[] } | null;
};

function paraPersonagem(c: Character): PersonagemAniList {
  const titulo = c.media?.nodes[0]?.title;
  return {
    anilistId: c.id,
    nome: c.name?.full ?? c.name?.native ?? "Sem nome",
    nomeOriginal: c.name?.native ?? null,
    imagem: c.image?.large ?? null,
    obra: titulo?.english ?? titulo?.romaji ?? titulo?.native ?? null,
  };
}

export async function pesquisarPersonagens(termo: string): Promise<PersonagemAniList[]> {
  const dados = await consultar<{ Page: { characters: Character[] } }>(
    `query ($termo: String) {
      Page(perPage: 18) {
        characters(search: $termo, sort: SEARCH_MATCH) { ${CAMPOS_PERSONAGEM} }
      }
    }`,
    { termo },
  );
  return dados?.Page.characters.map(paraPersonagem) ?? [];
}

export async function obterPersonagem(id: number): Promise<PersonagemAniList | null> {
  const dados = await consultar<{ Character: Character | null }>(
    `query ($id: Int) { Character(id: $id) { ${CAMPOS_PERSONAGEM} } }`,
    { id },
  );
  return dados?.Character ? paraPersonagem(dados.Character) : null;
}

export type PapelPersonagem = "principal" | "secundario";

export type PersonagemDaObra = {
  anilistId: number;
  nome: string;
  imagem: string | null;
  papel: PapelPersonagem;
};

type EdgePersonagem = {
  role: string | null;
  node: {
    id: number;
    name: { full: string | null; native: string | null } | null;
    image: { large: string | null } | null;
  } | null;
};

export async function obterPersonagensDaObra(anilistId: number): Promise<PersonagemDaObra[]> {
  const dados = await consultar<{ Media: { characters: { edges: EdgePersonagem[] } | null } | null }>(
    `query ($id: Int) {
      Media(id: $id, isAdult: false) {
        characters(sort: [ROLE, RELEVANCE, FAVOURITES_DESC], perPage: 12) {
          edges {
            role
            node {
              id
              name { full native }
              image { large }
            }
          }
        }
      }
    }`,
    { id: anilistId },
  );

  const edges = dados?.Media?.characters?.edges ?? [];
  return edges.flatMap((edge) => {
    if (!edge.node || (edge.role !== "MAIN" && edge.role !== "SUPPORTING")) return [];
    return [
      {
        anilistId: edge.node.id,
        nome: edge.node.name?.full ?? edge.node.name?.native ?? "Sem nome",
        imagem: edge.node.image?.large ?? null,
        papel: edge.role === "MAIN" ? "principal" : "secundario",
      },
    ];
  });
}

export type ObraDoPersonagem = {
  anilistId: number;
  nome: string;
  imagem: string | null;
  tipo: Tipo;
  ano: number | null;
  papel: PapelPersonagem;
};

export type FichaPersonagem = {
  anilistId: number;
  nome: string;
  nomeOriginal: string | null;
  imagem: string | null;
  /** Como a AniList escreve: "17", "14-19", "11-" ou um texto qualquer. */
  idade: string | null;
  aniversario: { dia: number; mes: number } | null;
  vozes: string[];
  /** Em inglês. Os spoilers vêm separados, para a tela esconder. */
  descricao: { texto: string; spoiler: boolean }[];
  obras: ObraDoPersonagem[];
};

type EdgeObra = {
  characterRole: string | null;
  voiceActors: { name: { full: string | null } | null }[] | null;
  node: (Pick<Media, "id" | "type" | "countryOfOrigin" | "title" | "coverImage" | "startDate"> & {
    format: string | null;
    isAdult: boolean | null;
  }) | null;
};

/** A descrição de personagem usa o markdown da AniList, com spoilers entre ~! e !~. */
function trechosDaDescricao(descricao: string) {
  const texto = textoPuro(descricao)
    .replace(/\bimg\d*%?\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, "$1")
    .replace(/(?<!\w)_([^_\n]+)_(?!\w)/g, "$1")
    .trim();
  // Com o grupo na expressão, split devolve os spoilers nas posições ímpares.
  return texto
    .split(/~!([\s\S]*?)!~/)
    .map((trecho, i) => ({ texto: i % 2 ? trecho.trim() : trecho, spoiler: i % 2 === 1 }))
    .filter((trecho) => trecho.texto !== "");
}

export async function obterFichaPersonagem(id: number): Promise<FichaPersonagem | null> {
  const dados = await consultar<{
    Character:
      | (Omit<Character, "media"> & {
          age: string | null;
          dateOfBirth: { month: number | null; day: number | null } | null;
          description: string | null;
          media: { edges: EdgeObra[] } | null;
        })
      | null;
  }>(
    `query ($id: Int) {
      Character(id: $id) {
        id age
        name { full native }
        image { large }
        dateOfBirth { month day }
        description(asHtml: false)
        media(sort: POPULARITY_DESC, perPage: 25) {
          edges {
            characterRole
            voiceActors(language: JAPANESE) { name { full } }
            node {
              id type format isAdult countryOfOrigin
              title { romaji english native }
              coverImage { extraLarge }
              startDate { year month day }
            }
          }
        }
      }
    }`,
    { id },
  );
  const c = dados?.Character;
  if (!c) return null;

  const edges = c.media?.edges ?? [];
  const { month: mes, day: dia } = c.dateOfBirth ?? {};
  return {
    anilistId: c.id,
    nome: c.name?.full ?? c.name?.native ?? "Sem nome",
    nomeOriginal: c.name?.native ?? null,
    imagem: c.image?.large ?? null,
    idade: c.age?.trim() || null,
    aniversario: mes && dia ? { dia, mes } : null,
    vozes: [...new Set(edges.flatMap((e) => (e.voiceActors ?? []).flatMap((v) => v.name?.full ?? [])))].slice(0, 3),
    descricao: trechosDaDescricao(c.description ?? ""),
    // O mesmo recorte da busca: sem conteúdo adulto nem novels, que o app não abre. Figurante também fica de fora.
    obras: edges.flatMap(({ node, characterRole }) => {
      if (!node || node.isAdult || node.format === "NOVEL") return [];
      if (characterRole !== "MAIN" && characterRole !== "SUPPORTING") return [];
      return [
        {
          anilistId: node.id,
          nome: node.title.english ?? node.title.romaji ?? node.title.native ?? "Sem título",
          imagem: node.coverImage?.extraLarge ?? null,
          tipo: tipoDe(node),
          ano: node.startDate?.year ?? null,
          papel: characterRole === "MAIN" ? "principal" : "secundario",
        } as const,
      ];
    }),
  };
}

type SugestaoMedia = {
  id: number;
  type: "ANIME" | "MANGA";
  countryOfOrigin: string | null;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage: { medium: string | null } | null;
  startDate: { year: number | null } | null;
};

const CAMPOS_SUGESTAO_MEDIA = `
  id type countryOfOrigin
  title { romaji english native }
  coverImage { medium }
  startDate { year }`;

export type SugestaoObra = {
  anilistId: number;
  tipo: Tipo;
  nome: string;
  nomeRomaji: string | null;
  ano: number | null;
  imagem: string | null;
};

function paraSugestaoObra(m: SugestaoMedia): SugestaoObra {
  return {
    anilistId: m.id,
    tipo:
      m.type === "ANIME"
        ? "Anime"
        : m.countryOfOrigin === "KR"
          ? "Manhwa"
          : m.countryOfOrigin === "CN" || m.countryOfOrigin === "TW"
            ? "Manhua"
            : "Mangá",
    nome: m.title.english ?? m.title.romaji ?? m.title.native ?? "Sem título",
    nomeRomaji: m.title.romaji,
    ano: m.startDate?.year ?? null,
    imagem: m.coverImage?.medium ?? null,
  };
}

async function buscarSugestoesMedia(
  termo: string,
  midia: Midia,
  ordem: "SEARCH_MATCH" | "POPULARITY_DESC" = "SEARCH_MATCH",
  quantidade = 6,
): Promise<SugestaoObra[]> {
  const dados = await consultar<{ Page: { media: SugestaoMedia[] } }>(
    `query ($termo: String, $tipo: MediaType, $ordem: [MediaSort], $quantidade: Int) {
      Page(perPage: $quantidade) {
        media(search: $termo, type: $tipo, isAdult: false, format_not: NOVEL, sort: $ordem) { ${CAMPOS_SUGESTAO_MEDIA} }
      }
    }`,
    { termo, tipo: midia.toUpperCase(), ordem: [ordem], quantidade },
  );
  return (dados?.Page.media ?? []).map(paraSugestaoObra);
}

async function popularesMedia(midia: Midia): Promise<SugestaoObra[]> {
  const paginas = await Promise.all(
    [1, 2].map((pagina) =>
      consultar<{ Page: { media: SugestaoMedia[] } }>(
        `query ($pagina: Int, $tipo: MediaType) {
          Page(page: $pagina, perPage: 50) {
            media(type: $tipo, isAdult: false, format_not: NOVEL, sort: POPULARITY_DESC) { ${CAMPOS_SUGESTAO_MEDIA} }
          }
        }`,
        { pagina, tipo: midia.toUpperCase() },
      ),
    ),
  );
  return paginas.flatMap((p) => (p?.Page.media ?? []).map(paraSugestaoObra));
}

async function popularesPersonagens(): Promise<PersonagemAniList[]> {
  const paginas = await Promise.all(
    [1, 2].map((pagina) =>
      consultar<{ Page: { characters: Character[] } }>(
        `query ($pagina: Int) {
          Page(page: $pagina, perPage: 50) {
            characters(sort: FAVOURITES_DESC) { ${CAMPOS_PERSONAGEM} }
          }
        }`,
        { pagina },
      ),
    ),
  );
  return paginas.flatMap((p) => (p?.Page.characters ?? []).map(paraPersonagem));
}

function probesParaErro(termo: string): string[] {
  const palavras = termo.trim().split(/\s+/).filter(Boolean);
  const primeira = palavras[0] ?? "";
  const candidatas = new Set<string>();

  if (palavras.length > 1) {
    for (const p of [...palavras].sort((a, b) => b.length - a.length).slice(0, 2)) {
      if (p.length >= 3) candidatas.add(p);
    }
  }
  if (primeira.length >= 4) candidatas.add(primeira.slice(0, 3));
  if (primeira.length >= 5) candidatas.add(primeira.slice(-3));

  candidatas.delete(termo);
  return [...candidatas].slice(0, 2);
}

/** Busca sugestões rápidas na AniList; se um erro de digitação zerar os resultados, busca em recortes + catálogo popular. */
export async function sugerirObras(termo: string, midia: Midia): Promise<SugestaoObra[]> {
  const diretos = await buscarSugestoesMedia(termo, midia, "SEARCH_MATCH", 6);
  if (diretos.length > 0 || termo.length < 3) return diretos;

  const probes = probesParaErro(termo);
  const [populares, ...lotes] = await Promise.all([
    popularesMedia(midia),
    ...probes.map((p) => buscarSugestoesMedia(p, midia, "POPULARITY_DESC", 20)),
  ]);
  const unicos = new Map<number, SugestaoObra>();
  for (const obra of [...populares, ...lotes.flat()]) unicos.set(obra.anilistId, obra);
  return [...unicos.values()];
}

async function buscarSugestoesPersonagens(
  termo: string,
  ordem: "SEARCH_MATCH" | "FAVOURITES_DESC" = "SEARCH_MATCH",
  quantidade = 6,
): Promise<PersonagemAniList[]> {
  const dados = await consultar<{ Page: { characters: Character[] } }>(
    `query ($termo: String, $ordem: [CharacterSort], $quantidade: Int) {
      Page(perPage: $quantidade) {
        characters(search: $termo, sort: $ordem) { ${CAMPOS_PERSONAGEM} }
      }
    }`,
    { termo, ordem: [ordem], quantidade },
  );
  return dados?.Page.characters.map(paraPersonagem) ?? [];
}

export async function sugerirPersonagens(termo: string): Promise<PersonagemAniList[]> {
  const diretos = await buscarSugestoesPersonagens(termo, "SEARCH_MATCH", 6);
  if (diretos.length > 0 || termo.length < 3) return diretos;

  const probes = probesParaErro(termo);
  const [populares, ...lotes] = await Promise.all([
    popularesPersonagens(),
    ...probes.map((p) => buscarSugestoesPersonagens(p, "FAVOURITES_DESC", 20)),
  ]);
  const unicos = new Map<number, PersonagemAniList>();
  for (const p of [...populares, ...lotes.flat()]) unicos.set(p.anilistId, p);
  return [...unicos.values()];
}
