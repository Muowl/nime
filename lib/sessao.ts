import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, dbSessoes } from "./db";

const COOKIE = "nime_sessao";
const DIA = 60 * 60 * 24;

export type Usuario = {
  id: number;
  username: string;
  nome: string;
  email: string;
  bio: string;
  avatar: string;
};

let tabela: Promise<unknown> | undefined;

/** Cria a tabela na primeira vez, porque o arquivo de sessões não vem no repositório. */
function garantirTabela() {
  return (tabela ??= dbSessoes
    .execute(
      `CREATE TABLE IF NOT EXISTS sessoes (
        hash TEXT PRIMARY KEY,
        usuario_id INTEGER NOT NULL,
        expira_em INTEGER NOT NULL -- segundos desde 1970
      )`,
    )
    .catch((erro) => {
      tabela = undefined; // tenta de novo na próxima
      throw erro;
    }));
}

/** O banco guarda só o hash: quem ler a tabela não consegue montar um cookie válido. */
const hashDe = (token: string) => createHash("sha256").update(token).digest("hex");

/** Sem "lembrar", o cookie some ao fechar o navegador e vale no máximo um dia. */
export async function criarSessao(usuarioId: number, lembrar: boolean) {
  const duracao = lembrar ? 30 * DIA : DIA;
  const token = randomBytes(32).toString("base64url");

  await garantirTabela();
  await dbSessoes.batch(
    [
      "DELETE FROM sessoes WHERE expira_em <= unixepoch()",
      {
        sql: "INSERT INTO sessoes (hash, usuario_id, expira_em) VALUES (?, ?, unixepoch() + ?)",
        args: [hashDe(token), usuarioId, duracao],
      },
    ],
    "write",
  );

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: lembrar ? duracao : undefined,
  });
}

/** Apaga a sessão no servidor também, para uma cópia do cookie parar de valer na hora. */
export async function encerrarSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await garantirTabela();
    await dbSessoes.execute({ sql: "DELETE FROM sessoes WHERE hash = ?", args: [hashDe(token)] });
  }
  jar.delete(COOKIE);
}

async function idDaSessao() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  await garantirTabela();
  const { rows } = await dbSessoes.execute({
    sql: "SELECT usuario_id FROM sessoes WHERE hash = ? AND expira_em > unixepoch()",
    args: [hashDe(token)],
  });
  return rows[0] ? Number(rows[0].usuario_id) : null;
}

export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  const id = await idDaSessao();
  if (!id) return null;
  const { rows } = await db.execute({
    sql: "SELECT id, username, nome, email, bio, imagem_perfil FROM users WHERE id = ?",
    args: [id],
  });
  const u = rows[0];
  if (!u) return null;
  return {
    id: Number(u.id),
    username: String(u.username),
    nome: String(u.nome),
    email: String(u.email),
    bio: String(u.bio),
    avatar: String(u.imagem_perfil),
  };
});

/** Use em toda página e ação que exige login. */
export async function exigirUsuario(): Promise<Usuario> {
  return (await usuarioAtual()) ?? redirect("/login");
}
