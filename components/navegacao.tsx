"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { urlAvatar } from "@/lib/avatares";
import { ContadorPedidos } from "./contador-pedidos";

const LINKS = [
  { href: "/", nome: "Início" },
  { href: "/lista", nome: "Lista" },
  { href: "/adicionar", nome: "Adicionar" },
  { href: "/pessoas", nome: "Pessoas" },
];

const ESTILO_ABA =
  "flex min-h-11 shrink-0 items-center rounded-md font-semibold whitespace-nowrap text-lilas transition-colors hover:bg-roxo-medio aria-[current=page]:bg-roxo-claro aria-[current=page]:text-roxo aria-[current=page]:hover:bg-roxo-claro";

export function Navegacao({ pedidos }: { pedidos: number }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="flex items-center gap-0.5 sm:gap-2">
      {LINKS.map(({ href, nome }) => {
        const atual = href === "/" ? caminho === "/" : caminho.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={atual ? "page" : undefined}
            className={`${ESTILO_ABA} px-1.5 sm:px-4`}
          >
            {nome}
            {href === "/pessoas" && <ContadorPedidos total={pedidos} className="ml-1.5 sm:ml-2" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function LinkPerfil({ nome, avatar }: { nome: string; avatar: string }) {
  const caminho = usePathname();
  const atual = caminho.startsWith("/perfil");

  return (
    <Link
      href="/perfil"
      aria-current={atual ? "page" : undefined}
      className={`${ESTILO_ABA} ml-auto gap-1.5 py-1 pr-1.5 pl-2 sm:gap-2.5 sm:pr-2 sm:pl-4`}
    >
      <span className="max-w-20 truncate sm:max-w-none">{nome.split(" ")[0]}</span>
      <Image
        src={urlAvatar(avatar)}
        alt="Seu perfil"
        width={36}
        height={36}
        className="size-8 shrink-0 rounded-full object-cover object-rosto sm:size-9"
      />
    </Link>
  );
}
