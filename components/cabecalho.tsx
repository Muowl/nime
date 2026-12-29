import Link from "next/link";
import type { Usuario } from "@/lib/sessao";
import { LinkPerfil, Navegacao } from "./navegacao";

export function Cabecalho({ usuario }: { usuario: Usuario }) {
  return (
    <header className="mx-auto flex h-16 max-w-6xl min-w-fit items-center gap-4 px-5">
      <Link href="/" className="shrink-0 font-display text-2xl whitespace-nowrap" aria-label="Nime, início">
        nime
      </Link>
      <Navegacao />
      <LinkPerfil nome={usuario.nome} avatar={usuario.avatar} />
    </header>
  );
}
