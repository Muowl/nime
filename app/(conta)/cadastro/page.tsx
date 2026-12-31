import type { Metadata } from "next";
import Link from "next/link";
import { TelaConta } from "@/components/tela-conta";
import { FormularioCadastro } from "./formulario";

export const metadata: Metadata = { title: "Criar conta" };

export default function PaginaCadastro() {
  return (
    <TelaConta chamada="Comece do episódio 1">
      <FormularioCadastro />
      <p className="mt-8 text-suave">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-semibold text-link underline underline-offset-4 hover:text-texto">
          Entre
        </Link>
      </p>
    </TelaConta>
  );
}
