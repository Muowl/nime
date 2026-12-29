import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { sair } from "@/lib/acoes/conta";
import { urlAvatar } from "@/lib/avatares";
import { situacao, SITUACOES, type Situacao } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Perfil" };

export default async function PaginaPerfil() {
  const usuario = await exigirUsuario();
  const itens = await listar(usuario.id);

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-x-12 gap-y-8 px-5 pt-8 sm:grid-cols-[auto_minmax(0,1fr)] lg:pt-12">
      <Image
        src={urlAvatar(usuario.avatar)}
        alt=""
        width={208}
        height={208}
        preload
        className="size-36 rounded-full object-cover sm:size-52"
      />
      <div>
        <h1 className="font-display text-4xl sm:text-5xl">{usuario.nome}</h1>
        <p className="mt-2 text-lg text-lilas">@{usuario.username}</p>
        {usuario.bio && <p className="mt-5 max-w-prose text-lg">{usuario.bio}</p>}
        <p className="mt-5 text-lilas">{usuario.email}</p>

        <ul className="mt-8 max-w-sm divide-y-2 divide-roxo-medio">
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
