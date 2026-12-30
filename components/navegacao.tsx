"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { urlAvatar } from "@/lib/avatares";
import { ContadorPedidos } from "./contador-pedidos";

const LINKS: { href: string; nome: string; soEmTelaLarga?: boolean }[] = [
  { href: "/", nome: "Início" },
  { href: "/lista", nome: "Lista" },
  { href: "/adicionar", nome: "Adicionar" },
  // No celular não cabe um quarto item: lá o caminho é o botão do perfil.
  { href: "/pessoas", nome: "Pessoas", soEmTelaLarga: true },
];

const ESTILO_ABA =
  "flex min-h-11 shrink-0 items-center rounded-md font-semibold whitespace-nowrap text-lilas transition-colors hover:bg-roxo-medio aria-[current=page]:bg-roxo-claro aria-[current=page]:text-roxo aria-[current=page]:hover:bg-roxo-claro";

export function Navegacao({ pedidos }: { pedidos: number }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="flex items-center sm:gap-2">
      {LINKS.map(({ href, nome, soEmTelaLarga }) => {
        const atual = href === "/" ? caminho === "/" : caminho.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={atual ? "page" : undefined}
            className={`${ESTILO_ABA} px-1.5 min-[22rem]:px-2 sm:px-4 ${soEmTelaLarga ? "max-sm:hidden" : ""}`}
          >
            {nome}
            {href === "/pessoas" && <ContadorPedidos total={pedidos} className="ml-2" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function LinkPerfil({ nome, avatar, pedidos }: { nome: string; avatar: string; pedidos: number }) {
  const caminho = usePathname();
  const atual = caminho.startsWith("/perfil");

  return (
    <Link
      href="/perfil"
      aria-current={atual ? "page" : undefined}
      className={`${ESTILO_ABA} relative ml-auto gap-2.5 p-1 sm:pr-2 sm:pl-4`}
    >
      <span className="hidden sm:inline">{nome.split(" ")[0]}</span>
      <Image
        src={urlAvatar(avatar)}
        alt="Seu perfil"
        width={36}
        height={36}
        className="size-9 rounded-full object-cover"
      />
      {/* No celular, "Pessoas" não está no menu: o aviso aparece aqui e no botão do perfil. */}
      <ContadorPedidos total={pedidos} className="absolute -top-1 -right-1 sm:hidden" />
    </Link>
  );
}
