"use client";

import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { ErroFormulario } from "@/components/erro-formulario";
import { cadastrar } from "@/lib/acoes/conta";

export function FormularioCadastro() {
  const [estado, acao, enviando] = useActionState(cadastrar, null);
  const v = estado?.valores;
  return (
    <form action={acao} className="space-y-5">
      <Campo rotulo="Nome" name="nome" autoComplete="name" maxLength={80} defaultValue={v?.nome} required />
      <Campo
        rotulo="Nome de usuário"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        maxLength={24}
        defaultValue={v?.username}
        required
      />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" defaultValue={v?.email} required />
      <Campo
        rotulo="Senha"
        dica="Pelo menos 8 caracteres."
        name="senha"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <ErroFormulario>{estado?.erro}</ErroFormulario>
      <button className="botao botao-rosa w-full" disabled={enviando}>
        {enviando ? "Criando…" : "Criar conta"}
      </button>
    </form>
  );
}
