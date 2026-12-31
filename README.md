# Nime

Lista pessoal de animes, mangás, manhwas e manhuas: o que você está vendo ou lendo e em que episódio ou capítulo parou.

Feito com Next.js (App Router), React, Tailwind CSS e SQLite. O catálogo da busca vem da [AniList](https://docs.anilist.co).

## Rodar o projeto

Precisa do Node.js 22 ou mais novo.

```
npm install
npm run dev
```

Abra http://localhost:3000. Nenhuma variável de ambiente é obrigatória em desenvolvimento.

Há duas contas de teste: `teste`, com a lista preenchida, e `vazio`, para ver as telas sem nada. A senha está em `scripts/criar-banco.mjs`.

## Banco de dados

O `DB/database.db` é versionado, para todo mundo desenvolver com os mesmos dados.

- **Só dados fictícios.** O que entra nele e vai para um commit fica no histórico do Git. Não cadastre e-mail nem senha de verdade.
- Usar o app altera o arquivo. Se a mudança não era para ser compartilhada, descarte com `git restore DB/database.db`.
- É um arquivo binário, então o Git não mescla duas versões. Em conflito, rode `npm run db:reset`, que recria o banco a partir de `tabelas.sql` e `scripts/dados-teste.json`.
- As sessões de login ficam em `DB/sessoes.db`, que é criado sozinho e não vai para o Git.
- Para mudar o esquema, edite `tabelas.sql` e rode `npm run db:reset`.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` e `npm start` | Versão de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Checagem de tipos |
| `npm run db:reset` | Apaga e recria o banco de desenvolvimento |

## Estrutura

- `app/(conta)`: login e cadastro
- `app/(app)`: páginas que exigem login (início, lista, adicionar, personagens, pessoas, perfil)
- `app/api/arroba`: diz se um @ está livre, para o cadastro e a edição do perfil
- `components`: o que mais de uma página usa
- `lib`: sessão, banco, AniList e, em `lib/acoes`, as Server Actions

## Referência de cores

Definidas como variáveis em `app/globals.css`.

| Cor | Hex | Uso |
| --- | --- | --- |
| Roxo | `#331155` | Fundo |
| Roxo claro | `#a777d6` | Faixa de destaque, página atual, bordas |
| Verde | `#9CD74C` | Progresso, links |
| Azul claro | `#87CEEB` | Obras concluídas, foco do teclado |
| Rosa | `#BF40BF` | Botões, em um tom um pouco mais escuro (`#BC3EBC`) para o texto branco ficar legível |

## Produção

Variáveis em `.env.example`. Hospedagens sem disco persistente, como a Vercel, não guardam o arquivo SQLite: nelas, aponte `DATABASE_URL` para um banco [Turso](https://turso.tech), que usa o mesmo cliente.
