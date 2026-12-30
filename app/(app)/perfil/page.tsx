import type { Metadata } from "next";
import Link from "next/link";
import { Capa } from "@/components/capa";
import { ContadorPedidos } from "@/components/contador-pedidos";
import { sair } from "@/lib/acoes/conta";
import { MAXIMO_DE_DESTAQUES, situacao, SITUACOES, type Situacao } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { contarPedidos } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";
import { SeletorAvatar } from "./seletor-avatar";

export const metadata: Metadata = { title: "Perfil" };

export default async function PaginaPerfil() {
  const usuario = await exigirUsuario();
  const [itens, pedidos] = await Promise.all([listar(usuario.id), contarPedidos(usuario.id)]);
  const destaques = itens.filter((i) => i.destaque !== null).sort((a, b) => a.destaque! - b.destaque!);

  return (
    <div className="flex flex-col gap-8 px-5 pt-10 sm:flex-row sm:items-start sm:gap-10">
      <SeletorAvatar avatar={usuario.avatar} />
      <div className="min-w-0 sm:flex-1">
        <h1 className="font-display text-5xl">{usuario.nome}</h1>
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
            <ul className="mt-3 grid grid-cols-3 gap-4">
              {destaques.map((item) => (
                <li key={item.id}>
                  <Link href={`/lista/${item.id}`} className="group block">
                    <Capa
                      nome={item.nome}
                      imagem={item.imagem}
                      sizes="180px"
                      className="w-full"
                    />
                    <span className="mt-2 line-clamp-2 text-base font-semibold group-hover:underline">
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
          <Link href="/pessoas" className="botao botao-contorno">
            Pessoas
            <ContadorPedidos total={pedidos} />
          </Link>
          <form action={sair}>
            <button className="botao botao-contorno">Sair</button>
          </form>
        </div>
      </div>
    </div>
  );
}
