import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BotaoFavoritar } from "@/components/botao-favoritar";
import { Capa } from "@/components/capa";
import { CapaPersonagem } from "@/components/capa-personagem";
import { obterFichaPersonagem, type FichaPersonagem } from "@/lib/anilist";
import { avataresDosFavoritos } from "@/lib/avatares";
import { jaNaLista } from "@/lib/lista";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";
import { exigirUsuario } from "@/lib/sessao";
import { Spoiler } from "./spoiler";
import { UsarComoFoto } from "./usar-como-foto";

/** Guardado por requisição, porque o título também usa. */
const carregar = cache(async (parametro: string) => {
  const usuario = await exigirUsuario();
  const id = Number(parametro);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const personagem = (await obterFichaPersonagem(id)) ?? notFound();
  return { usuario, personagem };
});

export async function generateMetadata({ params }: PageProps<"/personagens/[id]">): Promise<Metadata> {
  return { title: (await carregar((await params).id)).personagem.nome };
}

export default async function PaginaPersonagem({ params }: PageProps<"/personagens/[id]">) {
  const { usuario, personagem } = await carregar((await params).id);
  const [favoritos, naLista] = await Promise.all([
    listarPersonagens(usuario.id),
    jaNaLista(
      usuario.id,
      personagem.obras.map((o) => o.anilistId),
    ),
  ]);
  const favorito = favoritos.find((p) => p.anilistId === personagem.anilistId);
  // A foto vem do favorito salvo, que é o que o servidor confere ao trocar.
  const [foto] = favorito ? avataresDosFavoritos([favorito]) : [];

  return (
    <article className="flex flex-col gap-6 px-4 pt-6 sm:flex-row sm:items-start sm:gap-10 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      <div className="flex shrink-0 items-end gap-4 sm:block sm:w-56">
        <CapaPersonagem
          nome={personagem.nome}
          imagem={personagem.imagem}
          prioridade
          sizes="(min-width: 640px) 224px, 160px"
          className="w-40 sm:w-full"
        />
        <div className="min-w-0 flex-1">
          <BotaoFavoritar
            anilistId={personagem.anilistId}
            nome={personagem.nome}
            favorito={favorito !== undefined}
            cheio={favoritos.length >= MAXIMO_DE_PERSONAGENS}
            porExtenso
          />
          {foto && <UsarComoFoto arquivo={foto.arquivo} atual={usuario.avatar} />}
        </div>
      </div>

      <div className="min-w-0 sm:flex-1">
        <h1 className="font-display text-4xl leading-tight">{personagem.nome}</h1>
        {personagem.nomeOriginal && personagem.nomeOriginal !== personagem.nome && (
          <p className="mt-2 text-lg text-lilas">{personagem.nomeOriginal}</p>
        )}

        <Dados personagem={personagem} />

        {personagem.descricao.length > 0 && (
          <details className="mt-6 max-w-prose">
            <summary className="font-semibold text-verde">Ler a descrição, em inglês</summary>
            <p lang="en" className="mt-2 leading-relaxed whitespace-pre-line text-lilas">
              {personagem.descricao.map((trecho, i) =>
                trecho.spoiler ? <Spoiler key={i} texto={trecho.texto} /> : trecho.texto,
              )}
            </p>
          </details>
        )}

        {personagem.obras.length > 0 && (
          <section className="mt-10" aria-labelledby="titulo-obras">
            <h2 id="titulo-obras" className="text-2xl font-bold">
              Onde aparece
            </h2>
            <ul className="mt-4 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]">
              {personagem.obras.map((obra) => {
                const itemId = naLista.get(obra.anilistId);
                return (
                  <li key={obra.anilistId}>
                    <Link href={itemId ? `/lista/${itemId}` : `/adicionar/${obra.anilistId}`} className="group block">
                      <span className="relative block">
                        <Capa
                          nome={obra.nome}
                          imagem={obra.imagem}
                          sizes="(min-width: 640px) 160px, 30vw"
                          className="w-full"
                        />
                        {itemId && (
                          <span className="absolute top-2 left-2 rounded-sm bg-verde px-2 py-0.5 text-xs font-bold text-roxo">
                            Na lista
                          </span>
                        )}
                      </span>
                      <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline">{obra.nome}</span>
                      <span className="mt-0.5 block text-xs text-lilas">
                        {obra.tipo}
                        {obra.ano && ` de ${obra.ano}`}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs ${
                          obra.papel === "principal" ? "font-semibold text-verde" : "text-lilas"
                        }`}
                      >
                        {obra.papel === "principal" ? "Protagonista" : "Secundário"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}

/** Só o que a AniList souber: muitos personagens não têm idade, aniversário nem voz. */
function Dados({ personagem }: { personagem: FichaPersonagem }) {
  const { idade, aniversario, vozes } = personagem;
  const dados = [
    { rotulo: "Idade", valor: idade && textoIdade(idade) },
    { rotulo: "Aniversário", valor: aniversario && textoAniversario(aniversario) },
    { rotulo: vozes.length > 1 ? "Vozes em japonês" : "Voz em japonês", valor: vozes.join(", ") },
  ].filter((d) => d.valor);
  if (dados.length === 0) return null;

  return (
    <dl className="mt-6 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
      {dados.map(({ rotulo, valor }) => (
        <div key={rotulo} className="contents">
          <dt className="font-semibold">{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A AniList escreve "17", "14-19" ou, para quem envelhece na história, "11-". O resto fica como veio. */
function textoIdade(idade: string) {
  if (idade === "1") return "1 ano";
  if (/^\d+$/.test(idade)) return `${idade} anos`;
  const faixa = idade.match(/^(\d+)-(\d*)$/);
  if (!faixa) return idade;
  return faixa[2] ? `${faixa[1]} a ${faixa[2]} anos` : `a partir de ${faixa[1]} anos`;
}

const DIA_E_MES = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

// O ano só serve para montar a data, e é bissexto para aceitar 29 de fevereiro.
const textoAniversario = ({ dia, mes }: { dia: number; mes: number }) =>
  DIA_E_MES.format(new Date(Date.UTC(2000, mes - 1, dia)));
