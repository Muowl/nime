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

Definidas como variáveis em `app/globals.css`, em dois grupos.

As cores da paleta são iguais nos dois temas. Use-as no que não depende do fundo da página: os selos, o texto da faixa de destaque, o que fica sobre uma imagem.

| Cor | Hex | Uso |
| --- | --- | --- |
| Roxo | `#331155` | Texto sobre a faixa e os selos |
| Roxo claro | `#a777d6` | Trilho do progresso, com transparência |
| Verde | `#9CD74C` | Selos, opções marcadas |
| Rosa | `#BF40BF` | Obras na fila e botões, estes em um tom um pouco mais escuro (`#BC3EBC`) para o texto branco ficar legível |

Os papéis mudam com o tema. Use-os em todo o resto.

| Papel | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `fundo` | `#FFFFFF` | `#331155` | Página |
| `elevado` | `#FFFFFF` | `#45216D` | Painéis, campos e menus |
| `superficie` | `#EBDCF9` | `#45216D` | Item sob o cursor, linhas divisórias, lugar de uma capa |
| `rebaixo` | `#EEE2FA` | `#331155` | Trilho das barras, item sob o cursor em um painel ou menu |
| `realce` | `#CFAEF3` | `#A777D6` | Faixa de destaque, página atual |
| `borda` | `#8A52C8` | `#A777D6` | Bordas |
| `texto` | `#331155` | `#F5EEFC` | Texto |
| `suave` | `#64408A` | `#CFB3EC` | Texto secundário |
| `link` | `#3F690B` | `#9CD74C` | Links |
| `progresso` | `#5DA500` | `#9CD74C` | Progresso, item escolhido |
| `azul` | `#2A93C9` | `#87CEEB` | Obras concluídas, foco do teclado |

O verde e o azul escurecem no claro porque os da paleta têm contraste de 1,7:1 sobre o branco.

O tema se escolhe no perfil: escuro (o padrão), claro ou o do sistema. A escolha fica em um cookie, vale para o navegador e não para a conta, e o servidor já entrega o HTML com ela.

## Produção

Variáveis em `.env.example`. Hospedagens sem disco persistente, como a Vercel, não guardam o arquivo SQLite: nelas, aponte `DATABASE_URL` para um banco [Turso](https://turso.tech), que usa o mesmo cliente.
