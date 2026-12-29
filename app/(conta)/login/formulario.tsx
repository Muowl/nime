"use client";

import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { ErroFormulario } from "@/components/erro-formulario";
import { entrar } from "@/lib/acoes/conta";

export function FormularioLogin() {
  const [estado, acao, enviando] = useActionState(entrar, null);
  return (
    <form action={acao} className="space-y-5">
      <Campo
        rotulo="E-mail ou usuário"
        name="login"
        autoComplete="username"
        autoCapitalize="none"
        defaultValue={estado?.valores?.login}
        required
      />
      <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" required />
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="lembrar" className="marca" />
        Continuar conectado por 30 dias
      </label>
      <ErroFormulario>{estado?.erro}</ErroFormulario>
      <button className="botao botao-rosa w-full" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
