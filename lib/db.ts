import "server-only";
import { createClient, type Client } from "@libsql/client";

// Em desenvolvimento o módulo é recarregado a cada edição; os clientes ficam no global
// para não abrir uma conexão nova toda vez.
const global_ = globalThis as typeof globalThis & { nimeDb?: Client; nimeDbSessoes?: Client };

const conectar = (arquivo: string) =>
  createClient({
    url: process.env.DATABASE_URL || `file:DB/${arquivo}`,
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });

export const db = (global_.nimeDb ??= conectar("database.db"));

// Sem DATABASE_URL, as sessões ficam em um arquivo próprio, fora do Git: entrar no app não altera
// o banco versionado nem leva a sessão de ninguém para um commit.
export const dbSessoes = (global_.nimeDbSessoes ??= conectar("sessoes.db"));

export function violouUnicidade(erro: unknown, coluna: string) {
  return erro instanceof Error && erro.message.includes("UNIQUE") && erro.message.includes(coluna);
}
