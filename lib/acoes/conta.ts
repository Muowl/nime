"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { erroDeArroba, limparArroba } from "../arroba";
import { AVATARES, avataresDosFavoritos } from "../avatares";
import { db, violouUnicidade } from "../db";
import { listarPersonagens } from "../personagens";
import { criarSessao, encerrarSessao, exigirUsuario } from "../sessao";

export type EstadoConta = {
  erro?: string;
  /** O que a pessoa digitou, para o formulário não voltar vazio. Nunca inclui a senha. */
  valores?: Record<string, string>;
} | null;

const texto = (form: FormData, campo: string) => String(form.get(campo) ?? "").trim();

function erroDeIdentidade({ nome, username, email }: { nome: string; username: string; email: string }) {
  if (!nome || nome.length > 80) return "Escreva seu nome, com até 80 caracteres.";
  const erro = erroDeArroba(username);
  if (erro) return erro;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Confira o e-mail: ele precisa ser como nome@site.com.";
}

function erroDeDuplicidade(erro: unknown) {
  if (violouUnicidade(erro, "users.username")) return "Esse @ já está em uso. Escolha outro.";
  if (violouUnicidade(erro, "users.email")) return "Já existe uma conta com esse e-mail.";
  throw erro;
}

/** Vale uma imagem do Nime ou a de um personagem que a pessoa favoritou, nunca uma URL qualquer. */
async function podeUsarAvatar(usuarioId: number, avatar: string) {
  const eDaOpcao = (a: { arquivo: string }) => a.arquivo === avatar;
  return AVATARES.some(eDaOpcao) || avataresDosFavoritos(await listarPersonagens(usuarioId)).some(eDaOpcao);
}

export async function entrar(_: EstadoConta, form: FormData): Promise<EstadoConta> {
  const login = texto(form, "login");
  const senha = String(form.get("senha") ?? "");

  const { rows } = await db.execute({
    sql: "SELECT id, senha FROM users WHERE email = ?1 OR username = ?2",
    args: [login, limparArroba(login)],
  });
  const conta = rows[0];
  if (!conta || !(await bcrypt.compare(senha, String(conta.senha)))) {
    return { erro: "E-mail, @ ou senha incorretos.", valores: { login } };
  }

  await criarSessao(Number(conta.id), form.get("lembrar") === "on");
  redirect("/");
}

export async function cadastrar(_: EstadoConta, form: FormData): Promise<EstadoConta> {
  const valores = {
    nome: texto(form, "nome"),
    username: limparArroba(texto(form, "username")),
    email: texto(form, "email"),
  };
  const senha = String(form.get("senha") ?? "");

  const erro = erroDeIdentidade(valores);
  if (erro) return { erro, valores };
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres.", valores };
  // O bcrypt ignora tudo depois de 72 bytes; melhor recusar do que cortar em silêncio.
  if (Buffer.byteLength(senha) > 72) return { erro: "A senha passou do limite de 72 caracteres.", valores };

  let id: number;
  try {
    const r = await db.execute({
      sql: "INSERT INTO users (nome, username, email, senha) VALUES (?, ?, ?, ?)",
      args: [valores.nome, valores.username, valores.email, await bcrypt.hash(senha, 10)],
    });
    id = Number(r.lastInsertRowid);
  } catch (e) {
    return { erro: erroDeDuplicidade(e), valores };
  }

  await criarSessao(id, false);
  redirect("/");
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}

export async function salvarPerfil(_: EstadoConta, form: FormData): Promise<EstadoConta> {
  const usuario = await exigirUsuario();
  const valores = {
    nome: texto(form, "nome"),
    username: limparArroba(texto(form, "username")),
    email: texto(form, "email"),
    bio: texto(form, "bio"),
    avatar: texto(form, "avatar"),
  };

  const erro = erroDeIdentidade(valores);
  if (erro) return { erro, valores };
  if (valores.bio.length > 160) return { erro: "A bio precisa ter até 160 caracteres.", valores };
  if (!(await podeUsarAvatar(usuario.id, valores.avatar))) return { erro: "Escolha uma das imagens.", valores };

  try {
    await db.execute({
      sql: "UPDATE users SET nome = ?, username = ?, email = ?, bio = ?, imagem_perfil = ? WHERE id = ?",
      args: [valores.nome, valores.username, valores.email, valores.bio, valores.avatar, usuario.id],
    });
  } catch (e) {
    return { erro: erroDeDuplicidade(e), valores };
  }

  revalidatePath("/", "layout");
  redirect("/perfil");
}

export async function trocarAvatar(avatar: string) {
  const usuario = await exigirUsuario();
  if (!(await podeUsarAvatar(usuario.id, avatar))) return;

  await db.execute({
    sql: "UPDATE users SET imagem_perfil = ? WHERE id = ?",
    args: [avatar, usuario.id],
  });
  revalidatePath("/", "layout");
}
