import type { Metadata } from "next";
import { FormularioExemplar } from "@/components/formulario-exemplar";
import { adicionarManual } from "@/lib/acoes/lista";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Cadastrar título" };

export default async function PaginaManual() {
  await exigirUsuario();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
      <h1 className="mb-8 font-display text-3xl sm:text-4xl">Cadastrar um título</h1>
      <FormularioExemplar acao={adicionarManual} rotulo="Adicionar à lista" voltarPara="/adicionar" />
    </div>
  );
}
