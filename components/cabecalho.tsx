import Link from "next/link";
import type { Usuario } from "@/lib/sessao";
import { LinkPerfil, Navegacao } from "./navegacao";

export function Cabecalho({ usuario, pedidos }: { usuario: Usuario; pedidos: number }) {
  return (
    <header className="flex h-16 items-center gap-1 px-5 min-[22rem]:gap-2 sm:gap-4">
      <Link href="/" className="shrink-0 font-display text-2xl whitespace-nowrap" aria-label="Nime, início">
        nime
      </Link>
      <Navegacao pedidos={pedidos} />
      <LinkPerfil nome={usuario.nome} avatar={usuario.avatar} pedidos={pedidos} />
    </header>
  );
}
