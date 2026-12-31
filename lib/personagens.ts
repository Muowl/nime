import "server-only";
import type { Row } from "@libsql/client";
import { AVATAR_PADRAO } from "./avatares";
import { db, violouUnicidade } from "./db";

export const MAXIMO_DE_PERSONAGENS = 6;

export type PersonagemFavorito = {
  id: number;
  anilistId: number;
  nome: string;
  obra: string | null;
  imagem: string | null;
};

let tabelaPronta: Promise<void> | undefined;

/** Garante a tabela mesmo em bancos criados antes desta mudança, sem perder dados locais. */
function garantirTabela() {
  return (tabelaPronta ??= db
    .executeMultiple(
      `CREATE TABLE IF NOT EXISTS personagem_favorito (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
         anilist_id INTEGER NOT NULL,
         nome TEXT NOT NULL,
         obra TEXT,
         imagem TEXT,
         ordem INTEGER NOT NULL DEFAULT 1,
         UNIQUE (usuario_id, anilist_id)
       );
       CREATE INDEX IF NOT EXISTS idx_personagem_usuario ON personagem_favorito (usuario_id, ordem, id);`,
    )
    .then(() => {}));
}

function paraFavorito(r: Row): PersonagemFavorito {
  return {
    id: Number(r.id),
    anilistId: Number(r.anilist_id),
    nome: String(r.nome),
    obra: r.obra === null ? null : String(r.obra),
    imagem: r.imagem === null ? null : String(r.imagem),
  };
}

export async function listarPersonagens(usuarioId: number) {
  await garantirTabela();
  const { rows } = await db.execute({
    sql: "SELECT id, anilist_id, nome, obra, imagem FROM personagem_favorito WHERE usuario_id = ? ORDER BY ordem ASC, id ASC",
    args: [usuarioId],
  });
  return rows.map(paraFavorito);
}

export async function adicionarPersonagem(
  usuarioId: number,
  personagem: Omit<PersonagemFavorito, "id">,
): Promise<"ok" | "duplicado" | "limite"> {
  await garantirTabela();
  const atuais = await listarPersonagens(usuarioId);
  if (atuais.some((p) => p.anilistId === personagem.anilistId)) return "duplicado";
  if (atuais.length >= MAXIMO_DE_PERSONAGENS) return "limite";

  try {
    await db.execute({
      sql: `INSERT INTO personagem_favorito (usuario_id, anilist_id, nome, obra, imagem, ordem)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [usuarioId, personagem.anilistId, personagem.nome, personagem.obra, personagem.imagem, atuais.length + 1],
    });
  } catch (e) {
    if (violouUnicidade(e, "personagem_favorito")) return "duplicado";
    throw e;
  }
  return "ok";
}

/** Se o personagem era a foto de perfil, ela volta à padrão. Diz se isso aconteceu. */
export async function removerPersonagem(usuarioId: number, anilistId: number) {
  await garantirTabela();
  const [foto] = await db.batch(
    [
      {
        sql: `UPDATE users SET imagem_perfil = ?3 WHERE id = ?1 AND imagem_perfil =
                (SELECT imagem FROM personagem_favorito WHERE usuario_id = ?1 AND anilist_id = ?2)`,
        args: [usuarioId, anilistId, AVATAR_PADRAO],
      },
      {
        sql: "DELETE FROM personagem_favorito WHERE usuario_id = ? AND anilist_id = ?",
        args: [usuarioId, anilistId],
      },
    ],
    "write",
  );
  return foto.rowsAffected > 0;
}
