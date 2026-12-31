-- Esquema do Nime. Depois de alterar, rode: npm run db:reset

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE, -- o arroba, sem o "@"; regras em lib/arroba.ts
    nome TEXT NOT NULL,
    senha TEXT NOT NULL, -- hash bcrypt
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    bio TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 160),
    imagem_perfil TEXT NOT NULL DEFAULT 'hikaru.jpg' -- arquivo em public/avatares ou URL da imagem de um personagem favorito
);

-- Cada linha é um item da lista de uma pessoa, com o progresso dela.
CREATE TABLE IF NOT EXISTS exemplar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    anilist_id INTEGER, -- nulo quando o item foi cadastrado à mão
    tipo TEXT NOT NULL CHECK (tipo IN ('Anime', 'Mangá', 'Manhwa', 'Manhua')),
    nome TEXT NOT NULL,
    nome_original TEXT,
    sinopse TEXT NOT NULL DEFAULT '',
    categoria TEXT NOT NULL DEFAULT '', -- separadas por vírgula
    imagem TEXT, -- URL da capa
    episodio_capitulo_total INTEGER CHECK (episodio_capitulo_total > 0), -- nulo: total desconhecido
    episodio_capitulo_assistido INTEGER NOT NULL DEFAULT 0 CHECK (episodio_capitulo_assistido >= 0),
    nota_geral REAL CHECK (nota_geral BETWEEN 0 AND 10), -- média da AniList
    nota_do_user REAL CHECK (nota_do_user BETWEEN 0 AND 10),
    notas_do_user TEXT NOT NULL DEFAULT '',
    data_lancamento TEXT, -- ISO: AAAA, AAAA-MM ou AAAA-MM-DD
    data_editado TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- UTC
    destaque INTEGER CHECK (destaque BETWEEN 1 AND 3), -- posição no perfil; nulo: fora dos destaques
    -- Como estava na AniList ao adicionar; nulo quando o item foi cadastrado à mão.
    status_obra TEXT CHECK (status_obra IN ('lancando', 'hiato', 'prevista', 'cancelada', 'finalizada')),
    UNIQUE (usuario_id, anilist_id)
);

CREATE INDEX IF NOT EXISTS idx_exemplar_usuario ON exemplar (usuario_id, data_editado DESC);

-- Uma posição por item: com o CHECK acima, ninguém passa de três destaques.
CREATE UNIQUE INDEX IF NOT EXISTS idx_exemplar_destaque ON exemplar (usuario_id, destaque);

-- Um pedido de amizade, que vira amizade quando quem recebeu aceita. Recusar ou desfazer apaga a linha.
CREATE TABLE IF NOT EXISTS amizade (
    de_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- quem pediu
    para_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- quem recebeu
    aceita INTEGER NOT NULL DEFAULT 0 CHECK (aceita IN (0, 1)),
    PRIMARY KEY (de_id, para_id),
    CHECK (de_id <> para_id)
);

-- Uma linha por par, não importa quem pediu: dois pedidos cruzados não viram duas amizades.
CREATE UNIQUE INDEX IF NOT EXISTS idx_amizade_par ON amizade (min(de_id, para_id), max(de_id, para_id));
CREATE INDEX IF NOT EXISTS idx_amizade_para ON amizade (para_id, aceita);

-- Personagens favoritos exibidos no perfil (até 6 por pessoa).
CREATE TABLE IF NOT EXISTS personagem_favorito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    anilist_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    obra TEXT, -- obra principal em que o personagem aparece
    imagem TEXT, -- URL da imagem na AniList
    ordem INTEGER NOT NULL DEFAULT 1,
    UNIQUE (usuario_id, anilist_id)
);

CREATE INDEX IF NOT EXISTS idx_personagem_usuario ON personagem_favorito (usuario_id, ordem, id);
