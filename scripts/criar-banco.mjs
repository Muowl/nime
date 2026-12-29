// Recria o banco de desenvolvimento do zero, só com dados fictícios.
// Uso: npm run db:reset
import { readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";

const raiz = new URL("../", import.meta.url);
const caminhoBanco = fileURLToPath(new URL("DB/database.db", raiz));

// Contas de teste. A senha é pública: nunca a use em uma conta real.
const SENHA_DE_TESTE = "nime-teste";
const usuarios = [
  { username: "teste", nome: "Conta de Teste", email: "teste@example.com", imagem: "bagre.jpg", bio: "Conta de desenvolvimento, com a lista preenchida." },
  { username: "vazio", nome: "Conta Vazia", email: "vazio@example.com", imagem: "hikaru.jpg", bio: "" },
];

const exemplares = JSON.parse(await readFile(new URL("dados-teste.json", import.meta.url), "utf8"));

await rm(caminhoBanco, { force: true });
// As sessões apontam para os ids das contas antigas, então saem junto.
await rm(new URL("DB/sessoes.db", raiz), { force: true });
const db = createClient({ url: `file:${caminhoBanco}` });
await db.executeMultiple(await readFile(new URL("tabelas.sql", raiz), "utf8"));

const senha = await bcrypt.hash(SENHA_DE_TESTE, 10);
await db.batch(
  usuarios.map((u) => ({
    sql: "INSERT INTO users (username, nome, email, senha, imagem_perfil, bio) VALUES (?, ?, ?, ?, ?, ?)",
    args: [u.username, u.nome, u.email, senha, u.imagem, u.bio],
  })),
  "write",
);

// Todos os itens vão para a primeira conta; a segunda serve para ver as telas vazias.
await db.batch(
  exemplares.map((e) => ({
    sql: `INSERT INTO exemplar (usuario_id, anilist_id, tipo, nome, nome_original, sinopse, categoria, imagem,
            episodio_capitulo_total, episodio_capitulo_assistido, nota_geral, nota_do_user, notas_do_user, data_lancamento, status_obra, data_editado)
          VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      e.anilist_id, e.tipo, e.nome, e.nome_original, e.sinopse, e.categoria, e.imagem, e.total, e.assistido,
      e.nota_geral, e.nota_do_user, e.notas_do_user, e.data_lancamento, e.status_obra, e.data_editado,
    ],
  })),
  "write",
);
db.close();

console.log(`Banco recriado em DB/database.db com ${usuarios.length} contas e ${exemplares.length} itens.`);
console.log(`Entre com "teste" ou "vazio"; a senha está em scripts/criar-banco.mjs.`);
