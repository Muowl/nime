import type { Metadata } from "next";
import Link from "next/link";
import { MAXIMO_DE_DESTAQUES } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";
import { EscolhaDestaques } from "./escolha";

export const metadata: Metadata = { title: "Animes em destaque" };

export default async function PaginaDestaques() {
  const usuario = await exigirUsuario();
  const animes = (await listar(usuario.id))
    .filter((i) => i.tipo === "Anime")
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
    .map(({ id, nome, imagem, destaque }) => ({ id, nome, imagem, destaque }));

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <h1 className="font-display text-4xl">Animes em destaque</h1>
      {animes.length === 0 ? (
        <>
          <p className="mt-4 text-lg text-lilas">Sua lista ainda não tem nenhum anime para destacar.</p>
          <Link href="/adicionar" className="botao botao-rosa mt-8">
            Adicionar um título
          </Link>
        </>
      ) : (
        <>
          <p className="mt-4 text-lg text-lilas">
            Escolha até {MAXIMO_DE_DESTAQUES} animes da sua lista. Eles aparecem no perfil na ordem em que você marcar.
          </p>
          <EscolhaDestaques animes={animes} />
        </>
      )}
    </div>
  );
}
