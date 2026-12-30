import "server-only";
import type { Row } from "@libsql/client";
import { db } from "./db";
import type { Exemplar, ExemplarVisivel, StatusObra, Tipo } from "./exemplar";

// Toda consulta recebe o dono e filtra por ele. Só listarDeAmigo lê a lista de outra pessoa, e nenhuma a altera.

const numeroOuNulo = (v: unknown) => (v === null ? null : Number(v));
const textoOuNulo = (v: unknown) => (v === null ? null : String(v));

function paraExemplar(r: Row): Exemplar {
  return {
    id: Number(r.id),
    anilistId: numeroOuNulo(r.anilist_id),
    tipo: String(r.tipo) as Tipo,
    nome: String(r.nome),
    nomeOriginal: textoOuNulo(r.nome_original),
    sinopse: String(r.sinopse),
    categorias: String(r.categoria).split(", ").filter(Boolean),
    imagem: textoOuNulo(r.imagem),
    total: numeroOuNulo(r.episodio_capitulo_total),
    assistido: Number(r.episodio_capitulo_assistido),
    notaGeral: numeroOuNulo(r.nota_geral),
    notaDoUser: numeroOuNulo(r.nota_do_user),
    notas: String(r.notas_do_user),
    lancamento: textoOuNulo(r.data_lancamento),
    statusObra: textoOuNulo(r.status_obra) as StatusObra | null,
    editadoEm: `${String(r.data_editado).replace(" ", "T")}Z`,
    destaque: numeroOuNulo(r.destaque),
  };
}

export async function listar(usuarioId: number) {
  const { rows } = await db.execute({
    sql: "SELECT * FROM exemplar WHERE usuario_id = ? ORDER BY data_editado DESC, id DESC",
    args: [usuarioId],
  });
  return rows.map(paraExemplar);
}

/** A lista de um amigo, sem as anotações. Quem confere a amizade é a consulta: sem ela, não vem nada. */
export async function listarDeAmigo(euId: number, amigoId: number): Promise<ExemplarVisivel[]> {
  const { rows } = await db.execute({
    sql: `SELECT * FROM exemplar
          WHERE usuario_id = ?2 AND EXISTS (
            SELECT 1 FROM amizade
            WHERE aceita = 1 AND ((de_id = ?1 AND para_id = ?2) OR (de_id = ?2 AND para_id = ?1))
          )
          ORDER BY data_editado DESC, id DESC`,
    args: [euId, amigoId],
  });
  return rows.map((r) => {
    const item: ExemplarVisivel & { notas?: string } = paraExemplar(r);
    delete item.notas;
    return item;
  });
}

export async function buscarNaLista(usuarioId: number, id: number) {
  const { rows } = await db.execute({
    sql: "SELECT * FROM exemplar WHERE id = ? AND usuario_id = ?",
    args: [id, usuarioId],
  });
  return rows[0] ? paraExemplar(rows[0]) : null;
}

/** Quais dos títulos da AniList já estão na lista: anilist_id -> id do item. */
export async function jaNaLista(usuarioId: number, anilistIds: number[]) {
  if (anilistIds.length === 0) return new Map<number, number>();
  const { rows } = await db.execute({
    sql: `SELECT anilist_id, id FROM exemplar
          WHERE usuario_id = ? AND anilist_id IN (${anilistIds.map(() => "?").join(", ")})`,
    args: [usuarioId, ...anilistIds],
  });
  return new Map(rows.map((r) => [Number(r.anilist_id), Number(r.id)]));
}

export type Anotacoes = Pick<Exemplar, "assistido" | "notaDoUser" | "notas">;
export type Ficha = Pick<Exemplar, "tipo" | "nome" | "categorias" | "total">;
export type Origem = Pick<
  Exemplar,
  "anilistId" | "nomeOriginal" | "sinopse" | "imagem" | "notaGeral" | "lancamento" | "statusObra"
>;

export async function inserir(usuarioId: number, e: Ficha & Anotacoes & Partial<Origem>) {
  const r = await db.execute({
    sql: `INSERT INTO exemplar (usuario_id, anilist_id, tipo, nome, nome_original, sinopse, categoria, imagem,
            episodio_capitulo_total, episodio_capitulo_assistido, nota_geral, nota_do_user, notas_do_user, data_lancamento,
            status_obra)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      usuarioId,
      e.anilistId ?? null,
      e.tipo,
      e.nome,
      e.nomeOriginal ?? null,
      e.sinopse ?? "",
      e.categorias.join(", "),
      e.imagem ?? null,
      e.total,
      e.assistido,
      e.notaGeral ?? null,
      e.notaDoUser,
      e.notas,
      e.lancamento ?? null,
      e.statusObra ?? null,
    ],
  });
  return Number(r.lastInsertRowid);
}

/** Só anime pode ser destaque: se o tipo mudar, o item sai do perfil. */
export async function atualizar(usuarioId: number, id: number, e: Ficha & Anotacoes) {
  const r = await db.execute({
    sql: `UPDATE exemplar SET tipo = ?, nome = ?, categoria = ?, episodio_capitulo_total = ?,
            episodio_capitulo_assistido = ?, nota_do_user = ?, notas_do_user = ?, data_editado = CURRENT_TIMESTAMP,
            destaque = CASE WHEN ? = 'Anime' THEN destaque END
          WHERE id = ? AND usuario_id = ?`,
    args: [
      e.tipo,
      e.nome,
      e.categorias.join(", "),
      e.total,
      e.assistido,
      e.notaDoUser,
      e.notas,
      e.tipo,
      id,
      usuarioId,
    ],
  });
  return r.rowsAffected > 0;
}

/** Soma no próprio UPDATE, para dois cliques seguidos não se perderem. */
export async function somarProgresso(usuarioId: number, id: number, passo: 1 | -1) {
  await db.execute({
    sql: `UPDATE exemplar
          SET episodio_capitulo_assistido = episodio_capitulo_assistido + ?1, data_editado = CURRENT_TIMESTAMP
          WHERE id = ?2 AND usuario_id = ?3
            AND episodio_capitulo_assistido + ?1 >= 0
            AND (episodio_capitulo_total IS NULL OR episodio_capitulo_assistido + ?1 <= episodio_capitulo_total)`,
    args: [passo, id, usuarioId],
  });
}

/** Troca os destaques do perfil pelos animes de `ids`, nessa ordem. */
export async function definirDestaques(usuarioId: number, ids: number[]) {
  await db.batch(
    [
      { sql: "UPDATE exemplar SET destaque = NULL WHERE usuario_id = ? AND destaque IS NOT NULL", args: [usuarioId] },
      ...ids.map((id, i) => ({
        sql: "UPDATE exemplar SET destaque = ? WHERE id = ? AND usuario_id = ? AND tipo = 'Anime'",
        args: [i + 1, id, usuarioId],
      })),
    ],
    "write",
  );
}

export async function remover(usuarioId: number, id: number) {
  await db.execute({ sql: "DELETE FROM exemplar WHERE id = ? AND usuario_id = ?", args: [id, usuarioId] });
}
