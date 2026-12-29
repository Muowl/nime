import Link from "next/link";
import type { Usuario } from "@/lib/sessao";
import { LinkPerfil, Navegacao } from "./navegacao";

export function Cabecalho({ usuario }: { usuario: Usuario }) {
  return (
    <header className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:gap-8">
      <Link href="/" className="font-display text-2xl" aria-label="Nime, início">
        nime
      </Link>
      <Navegacao />
      <LinkPerfil nome={usuario.nome} avatar={usuario.avatar} />
    </header>
  );
}
