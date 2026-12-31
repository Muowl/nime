// Busca tolerante a acentos e erros de digitação (Damerau-Levenshtein), compartilhada entre servidor e navegador.

export type Sugestao = {
  id: string;
  titulo: string;
  subtitulo?: string;
  imagem?: string | null;
  redonda?: boolean;
  valor: string;
};

export const normalizarTexto = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();

/** Distância de edição com transposição de letras adjacentes (ex.: "frerien" -> "frieren" = 1). */
export function distanciaEdicao(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const d: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let melhor = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        melhor = Math.min(melhor, d[i - 2][j - 2] + 1);
      }
      d[i][j] = melhor;
    }
  }
  return d[m][n];
}

/**
 * Pontua quão bem `consulta` casa com `alvo` (quanto maior, melhor; 0 significa sem correspondência).
 * Aceita prefixo, trecho exato e erros de digitação proporcionais ao tamanho da palavra.
 */
export function pontuarBusca(consultaBruta: string, alvoBruto: string): number {
  const consulta = normalizarTexto(consultaBruta);
  const alvo = normalizarTexto(alvoBruto);
  if (!consulta || !alvo) return 0;

  if (alvo === consulta) return 100;
  if (alvo.startsWith(consulta)) return 90;
  if (alvo.includes(consulta)) return 75;

  const consultaJunta = consulta.replace(/[^a-z0-9]+/g, "");
  const alvoJunto = alvo.replace(/[^a-z0-9]+/g, "");
  if (consultaJunta.length >= 4 && alvoJunto.includes(consultaJunta)) return 72;
  if (consultaJunta.length >= 4 && alvoJunto.length >= 4) {
    const limite = consultaJunta.length <= 6 ? 2 : 3;
    const prefixoJunto = alvoJunto.slice(0, Math.min(alvoJunto.length, consultaJunta.length + 1));
    const distJunto = Math.min(distanciaEdicao(consultaJunta, alvoJunto), distanciaEdicao(consultaJunta, prefixoJunto));
    if (distJunto <= limite) return Math.max(40, 70 - distJunto * 12);
  }

  const palavrasAlvo = alvo.split(/[^a-z0-9]+/).filter(Boolean);
  const palavrasConsulta = consulta.split(/[^a-z0-9]+/).filter(Boolean);
  if (palavrasConsulta.length === 0 || palavrasAlvo.length === 0) return 0;

  let soma = 0;
  for (const termo of palavrasConsulta) {
    let melhorPalavra = 0;
    const limiteErros = termo.length <= 3 ? 1 : termo.length <= 6 ? 2 : 3;

    for (const palavra of palavrasAlvo) {
      if (palavra.startsWith(termo)) {
        melhorPalavra = Math.max(melhorPalavra, 85);
        continue;
      }
      if (palavra.includes(termo)) {
        melhorPalavra = Math.max(melhorPalavra, 70);
        continue;
      }
      if (termo.length < 3) continue;

      // Compara com a palavra inteira e também com o prefixo de mesmo tamanho (para enquanto a pessoa ainda digita).
      const prefixo = palavra.slice(0, Math.min(palavra.length, termo.length + 1));
      const dist = Math.min(distanciaEdicao(termo, palavra), distanciaEdicao(termo, prefixo));
      if (dist <= limiteErros) {
        melhorPalavra = Math.max(melhorPalavra, Math.max(30, 65 - dist * 15));
      }
    }

    if (melhorPalavra === 0) return 0;
    soma += melhorPalavra;
  }

  return soma / palavrasConsulta.length;
}

export function filtrarAproximado<T>(
  itens: T[],
  consulta: string,
  textosDe: (item: T) => string[],
  limite = 6,
): T[] {
  const limpa = normalizarTexto(consulta);
  if (!limpa) return [];

  return itens
    .map((item) => {
      const melhor = textosDe(item).reduce((max, t) => Math.max(max, pontuarBusca(limpa, t)), 0);
      return { item, melhor };
    })
    .filter((x) => x.melhor > 0)
    .sort((a, b) => b.melhor - a.melhor)
    .slice(0, limite)
    .map((x) => x.item);
}
