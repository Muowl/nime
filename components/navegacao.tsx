"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", nome: "Início" },
  { href: "/lista", nome: "Lista" },
  { href: "/adicionar", nome: "Adicionar" },
];

export function Navegacao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="flex gap-1 sm:gap-3">
      {LINKS.map(({ href, nome }) => {
        const atual = href === "/" ? caminho === "/" : caminho.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={atual ? "page" : undefined}
            className="flex min-h-11 items-center px-2 font-semibold text-lilas transition-colors hover:text-claro aria-[current=page]:text-verde"
          >
            {nome}
          </Link>
        );
      })}
    </nav>
  );
}
