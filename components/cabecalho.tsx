import Image from "next/image";
import Link from "next/link";
import { urlAvatar } from "@/lib/avatares";
import type { Usuario } from "@/lib/sessao";
import { Navegacao } from "./navegacao";

export function Cabecalho({ usuario }: { usuario: Usuario }) {
  return (
    <header className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:gap-8">
      <Link href="/" className="font-display text-2xl" aria-label="Nime, início">
        nime
      </Link>
      <Navegacao />
      <Link href="/perfil" className="group ml-auto flex min-h-11 items-center gap-3 font-semibold">
        <span className="hidden group-hover:underline sm:inline">{usuario.nome.split(" ")[0]}</span>
        <Image
          src={urlAvatar(usuario.avatar)}
          alt="Seu perfil"
          width={36}
          height={36}
          className="size-9 rounded-full object-cover"
        />
      </Link>
    </header>
  );
}
