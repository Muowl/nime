import type { Metadata } from "next";
import Link from "next/link";
import { listar } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { ListaFiltravel } from "./lista-filtravel";

export const metadata: Metadata = { title: "Lista" };

export default async function PaginaLista() {
  const usuario = await exigirUsuario();
  const itens = await listar(usuario.id);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
      <h1 className="font-display text-4xl sm:text-5xl">Sua lista</h1>
      {itens.length === 0 ? (
        <>
          <p className="mt-4 text-lg text-lilas">Nada por aqui ainda. Busque um título e marque onde você parou.</p>
          <Link href="/adicionar" className="botao botao-rosa mt-8">
            Adicionar um título
          </Link>
        </>
      ) : (
        <ListaFiltravel itens={itens} />
      )}
    </div>
  );
}
