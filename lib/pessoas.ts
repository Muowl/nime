import "server-only";
import { db } from "./db";

/** O que uma pessoa vê da outra. E-mail, bio e lista ficam de fora. */
export type Pessoa = { arroba: string; nome: string; avatar: string };

export const MAXIMO_DE_PESSOAS = 20;

/** Quem tem o trecho no arroba, com os que começam por ele na frente. Espera um trecho já limpo. */
export async function buscarPessoas(trecho: string): Promise<Pessoa[]> {
  const { rows } = await db.execute({
    // instr em vez de LIKE, onde o "_" valeria por qualquer letra.
    sql: `SELECT username, nome, imagem_perfil FROM users
          WHERE instr(lower(username), ?1) > 0
          ORDER BY instr(lower(username), ?1), username
          LIMIT ?2`,
    args: [trecho, MAXIMO_DE_PESSOAS],
  });
  return rows.map((r) => ({ arroba: String(r.username), nome: String(r.nome), avatar: String(r.imagem_perfil) }));
}
