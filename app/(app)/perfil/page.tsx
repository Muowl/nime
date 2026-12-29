import type { Metadata } from "next";
import Link from "next/link";
import { Capa } from "@/components/capa";
import { sair } from "@/lib/acoes/conta";
import { MAXIMO_DE_DESTAQUES, situacao, SITUACOES, type Situacao } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { SeletorAvatar } from "./seletor-avatar";

export const metadata: Metadata = { title: "Perfil" };

export default async function PaginaPerfil() {
  const usuario = await exigirUsuario();
  const itens = await listar(usuario.id);
  const destaques = itens.filter((i) => i.destaque !== null).sort((a, b) => a.destaque! - b.destaque!);

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-x-12 gap-y-8 px-5 pt-8 sm:grid-cols-[auto_minmax(0,1fr)] lg:pt-12">
      <SeletorAvatar avatar={usuario.avatar} />
      <div>
        <h1 className="font-display text-4xl sm:text-5xl">{usuario.nome}</h1>
        <p className="mt-2 text-lg text-lilas">@{usuario.username}</p>
        {usuario.bio && <p className="mt-5 max-w-prose text-lg">{usuario.bio}</p>}
        <p className="mt-5 text-lilas">{usuario.email}</p>

        <section className="mt-10 max-w-xl">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Em destaque</h2>
            {destaques.length > 0 && (
              <Link
                href="/perfil/destaques"
                aria-label="Trocar animes em destaque"
                className="inline-flex min-h-11 items-center font-semibold text-verde underline-offset-4 hover:underline"
              >
                Trocar
              </Link>
            )}
          </div>
          {destaques.length > 0 ? (
            <ul className="mt-3 grid grid-cols-3 gap-3 sm:gap-5">
              {destaques.map((item) => (
                <li key={item.id}>
                  <Link href={`/lista/${item.id}`} className="group block">
                    <Capa
                      nome={item.nome}
                      imagem={item.imagem}
                      sizes="(min-width: 640px) 180px, 33vw"
                      className="w-full"
                    />
                    <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline sm:text-base">
                      {item.nome}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="mt-2 text-lilas">Mostre aqui até {MAXIMO_DE_DESTAQUES} animes da sua lista.</p>
              <Link href="/perfil/destaques" className="botao botao-contorno mt-4">
                Escolher animes
              </Link>
            </>
          )}
        </section>

        <ul className="mt-10 max-w-sm divide-y-2 divide-roxo-medio">
          {(Object.entries(SITUACOES) as [Situacao, string][]).map(([chave, nome]) => (
            <li key={chave}>
              <Link
                href={`/lista?situacao=${chave}`}
                className="flex min-h-12 items-center justify-between underline-offset-4 hover:underline"
              >
                {nome}
                <span className="font-display text-xl tabular-nums">
                  {itens.filter((i) => situacao(i) === chave).length}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/perfil/editar" className="botao botao-rosa">
            Editar perfil
          </Link>
          <form action={sair}>
            <button className="botao botao-contorno">Sair</button>
          </form>
        </div>
      </div>
    </div>
  );
}
