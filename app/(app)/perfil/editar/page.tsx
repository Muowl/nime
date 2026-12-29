import type { Metadata } from "next";
import { exigirUsuario } from "@/lib/sessao";
import { FormularioPerfil } from "./formulario";

export const metadata: Metadata = { title: "Editar perfil" };

export default async function PaginaEditarPerfil() {
  const usuario = await exigirUsuario();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
      <h1 className="mb-8 font-display text-3xl sm:text-4xl">Editar perfil</h1>
      <FormularioPerfil usuario={usuario} />
    </div>
  );
}
