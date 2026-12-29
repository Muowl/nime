import "server-only";
import { createClient, type Client } from "@libsql/client";

// Em desenvolvimento o módulo é recarregado a cada edição; o cliente fica no global
// para não abrir uma conexão nova toda vez.
const global_ = globalThis as typeof globalThis & { nimeDb?: Client };

export const db = (global_.nimeDb ??= createClient({
  url: process.env.DATABASE_URL || "file:DB/database.db",
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
}));

export function violouUnicidade(erro: unknown, coluna: string) {
  return erro instanceof Error && erro.message.includes("UNIQUE") && erro.message.includes(coluna);
}
