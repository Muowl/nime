import "server-only";
import type { Row } from "@libsql/client";
import { db } from "./db";

export type Relacao = "voce" | "nenhuma" | "enviada" | "recebida" | "amigos";

/** O que qualquer pessoa vê da outra. A bio e a lista são só para amigos; o e-mail, para ninguém. */
export type Pessoa = { id: number; arroba: string; nome: string; avatar: string; relacao: Relacao };

export const MAXIMO_DE_PESSOAS = 20;

// Em toda consulta daqui, ?1 é quem está olhando.
const COLUNAS = "u.id, u.username, u.nome, u.imagem_perfil, a.de_id, a.aceita";
const AMIZADE = "amizade a ON (a.de_id = ?1 AND a.para_id = u.id) OR (a.para_id = ?1 AND a.de_id = u.id)";

function paraPessoa(r: Row, euId: number): Pessoa {
  const relacao = (): Relacao => {
    if (Number(r.id) === euId) return "voce";
    if (r.de_id === null) return "nenhuma";
    if (Number(r.aceita) === 1) return "amigos";
    return Number(r.de_id) === euId ? "enviada" : "recebida";
  };
  return {
    id: Number(r.id),
    arroba: String(r.username),
    nome: String(r.nome),
    avatar: String(r.imagem_perfil),
    relacao: relacao(),
  };
}

/** Quem tem o trecho no arroba, com os que começam por ele na frente. Espera um trecho já limpo. */
export async function buscarPessoas(euId: number, trecho: string) {
  const { rows } = await db.execute({
    // instr em vez de LIKE, onde o "_" valeria por qualquer letra.
    sql: `SELECT ${COLUNAS} FROM users u LEFT JOIN ${AMIZADE}
          WHERE instr(lower(u.username), ?2) > 0
          ORDER BY instr(lower(u.username), ?2), u.username
          LIMIT ?3`,
    args: [euId, trecho, MAXIMO_DE_PESSOAS],
  });
  return rows.map((r) => paraPessoa(r, euId));
}

/** A bio vem nula se vocês não são amigos. */
export async function obterPessoa(euId: number, arroba: string) {
  const { rows } = await db.execute({
    sql: `SELECT ${COLUNAS}, CASE WHEN a.aceita = 1 THEN u.bio END AS bio
          FROM users u LEFT JOIN ${AMIZADE} WHERE u.username = ?2`,
    args: [euId, arroba],
  });
  const r = rows[0];
  return r ? { ...paraPessoa(r, euId), bio: r.bio === null ? null : String(r.bio) } : null;
}

/** Amigos e pedidos ainda sem resposta, nos dois sentidos. */
export async function listarConexoes(euId: number) {
  const { rows } = await db.execute({
    sql: `SELECT ${COLUNAS} FROM users u JOIN ${AMIZADE} ORDER BY u.nome COLLATE NOCASE, u.username`,
    args: [euId],
  });
  return rows.map((r) => paraPessoa(r, euId));
}

export async function contarPedidos(euId: number) {
  const { rows } = await db.execute({
    sql: "SELECT count(*) AS total FROM amizade WHERE para_id = ? AND aceita = 0",
    args: [euId],
  });
  return Number(rows[0].total);
}

/** Se a outra pessoa já tinha pedido, vale como aceite. */
export async function pedirAmizade(euId: number, outroId: number) {
  await db.batch(
    [
      { sql: "UPDATE amizade SET aceita = 1 WHERE de_id = ? AND para_id = ?", args: [outroId, euId] },
      {
        // Já existindo uma linha para o par, o índice único faz este INSERT não ter efeito.
        sql: "INSERT OR IGNORE INTO amizade (de_id, para_id) SELECT ?1, id FROM users WHERE id = ?2 AND id <> ?1",
        args: [euId, outroId],
      },
    ],
    "write",
  );
}

/** Só quem recebeu o pedido aceita. */
export async function aceitarPedido(euId: number, outroId: number) {
  await db.execute({ sql: "UPDATE amizade SET aceita = 1 WHERE de_id = ? AND para_id = ?", args: [outroId, euId] });
}

// Recusar e cancelar só apagam o que ainda está pendente: um clique em uma tela antiga não desfaz uma amizade.
export async function recusarPedido(euId: number, outroId: number) {
  await db.execute({
    sql: "DELETE FROM amizade WHERE de_id = ? AND para_id = ? AND aceita = 0",
    args: [outroId, euId],
  });
}

export async function cancelarPedido(euId: number, outroId: number) {
  await db.execute({
    sql: "DELETE FROM amizade WHERE de_id = ? AND para_id = ? AND aceita = 0",
    args: [euId, outroId],
  });
}

export async function desfazerAmizade(euId: number, outroId: number) {
  await db.execute({
    sql: `DELETE FROM amizade
          WHERE aceita = 1 AND ((de_id = ?1 AND para_id = ?2) OR (de_id = ?2 AND para_id = ?1))`,
    args: [euId, outroId],
  });
}

/** Lista enxuta de usuários para sugestões aproximadas na busca de pessoas. */
export async function listarUsuariosParaSugestao() {
  const { rows } = await db.execute("SELECT id, username, nome, imagem_perfil FROM users ORDER BY username LIMIT 200");
  return rows.map((r) => ({
    id: Number(r.id),
    arroba: String(r.username),
    nome: String(r.nome),
    avatar: String(r.imagem_perfil),
  }));
}
