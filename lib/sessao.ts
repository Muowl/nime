import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";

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

function chave() {
  const segredo = process.env.SESSION_SECRET;
  if (!segredo && process.env.NODE_ENV === "production") {
    throw new Error("Defina SESSION_SECRET no ambiente (veja .env.example).");
  }
  return new TextEncoder().encode(segredo || "somente-para-desenvolvimento-local");
}

/** Sem "lembrar", o cookie some ao fechar o navegador e vale no máximo um dia. */
export async function criarSessao(usuarioId: number, lembrar: boolean) {
  const duracao = lembrar ? 30 * DIA : DIA;
  const token = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(usuarioId))
    .setExpirationTime(`${duracao}s`)
    .sign(chave());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: lembrar ? duracao : undefined,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE);
}

async function idDaSessao() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const segredo = chave();
  try {
    const { payload } = await jwtVerify(token, segredo, { algorithms: ["HS256"] });
    return Number(payload.sub);
  } catch {
    return null; // expirado ou adulterado
  }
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
