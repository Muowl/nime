import type { Metadata } from "next";
import { FormularioExemplar } from "@/components/formulario-exemplar";
import { adicionarManual } from "@/lib/acoes/lista";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Cadastrar título" };

export default async function PaginaManual() {
  await exigirUsuario();
  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <h1 className="mb-8 font-display text-4xl">Cadastrar um título</h1>
      <FormularioExemplar acao={adicionarManual} rotulo="Adicionar à lista" voltarPara="/adicionar" />
    </div>
  );
}
