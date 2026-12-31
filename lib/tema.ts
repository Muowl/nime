export const TEMAS = [
  { valor: "escuro", nome: "Escuro" },
  { valor: "claro", nome: "Claro" },
  { valor: "sistema", nome: "Sistema" },
] as const;

export type Tema = (typeof TEMAS)[number]["valor"];

/** Sem escolha, ou com um valor que não existe, vale o escuro. */
export const lerTema = (valor: unknown): Tema => TEMAS.find((t) => t.valor === valor)?.valor ?? "escuro";
