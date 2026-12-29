import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormularioExemplar } from "@/components/formulario-exemplar";
import { editar } from "@/lib/acoes/lista";
import { buscarNaLista } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Editar" };

export default async function PaginaEditarItem({ params }: PageProps<"/lista/[id]/editar">) {
  const usuario = await exigirUsuario();
  const item = (await buscarNaLista(usuario.id, Number((await params).id))) ?? notFound();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
      <h1 className="mb-8 font-display text-3xl sm:text-4xl">Editar {item.nome}</h1>
      <FormularioExemplar
        acao={editar.bind(null, item.id)}
        inicial={{
          nome: item.nome,
          tipo: item.tipo,
          categorias: item.categorias,
          total: item.total?.toString() ?? "",
          assistido: item.assistido.toString(),
          nota: item.notaDoUser?.toString() ?? "",
          notas: item.notas,
        }}
        rotulo="Salvar alterações"
        voltarPara={`/lista/${item.id}`}
      />
    </div>
  );
}
