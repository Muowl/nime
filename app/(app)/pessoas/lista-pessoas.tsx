import Image from "next/image";
import Link from "next/link";
import { AcoesAmizade } from "@/components/acoes-amizade";
import { urlAvatar } from "@/lib/avatares";
import type { Pessoa } from "@/lib/pessoas";

export function ListaPessoas({ pessoas }: { pessoas: Pessoa[] }) {
  return (
    <ul className="max-w-2xl divide-y-2 divide-roxo-medio">
      {pessoas.map((pessoa) => (
        // No celular, quando os botões não cabem ao lado do nome, descem para a linha de baixo.
        <li key={pessoa.id} className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3 py-3">
          <Link href={`/pessoas/${pessoa.arroba}`} className="group flex min-w-0 flex-1 basis-48 items-center gap-4">
            <Image
              src={urlAvatar(pessoa.avatar)}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-full object-cover object-rosto"
            />
            <span className="min-w-0">
              <span className="block font-semibold underline-offset-4 group-hover:underline">{pessoa.nome}</span>
              <span className="block text-lilas">@{pessoa.arroba}</span>
            </span>
          </Link>
          <AcoesAmizade pessoa={pessoa} />
        </li>
      ))}
    </ul>
  );
}
