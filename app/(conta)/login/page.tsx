import type { Metadata } from "next";
import Link from "next/link";
import { TelaConta } from "@/components/tela-conta";
import { FormularioLogin } from "./formulario";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaLogin() {
  return (
    <TelaConta chamada="Onde você parou?">
      <FormularioLogin />
      <p className="mt-8 text-lilas">
        Primeira vez aqui?{" "}
        <Link href="/cadastro" className="font-semibold text-verde underline underline-offset-4 hover:text-claro">
          Crie sua conta
        </Link>
      </p>
    </TelaConta>
  );
}
