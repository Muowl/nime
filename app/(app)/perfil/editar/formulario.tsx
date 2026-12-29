"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { ErroFormulario } from "@/components/erro-formulario";
import { salvarPerfil } from "@/lib/acoes/conta";
import { AVATARES, urlAvatar } from "@/lib/avatares";
import type { Usuario } from "@/lib/sessao";

export function FormularioPerfil({ usuario }: { usuario: Usuario }) {
  const [estado, acao, enviando] = useActionState(salvarPerfil, null);
  const v = estado?.valores ?? usuario;

  return (
    <form action={acao} className="max-w-2xl space-y-6">
      <fieldset key={v.avatar}>
        <legend className="mb-3 font-semibold">Imagem</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
          {AVATARES.map(({ arquivo, nome }) => (
            <label
              key={arquivo}
              title={nome}
              className="rounded-full border-4 border-transparent transition-colors has-checked:border-verde has-focus-visible:outline-3 has-focus-visible:outline-azul hover:border-roxo-claro has-checked:hover:border-verde"
            >
              <input
                type="radio"
                name="avatar"
                value={arquivo}
                defaultChecked={v.avatar === arquivo}
                className="sr-only"
              />
              <Image
                src={urlAvatar(arquivo)}
                alt={nome}
                width={96}
                height={96}
                className="aspect-square w-full rounded-full object-cover"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <Campo rotulo="Nome" name="nome" autoComplete="name" maxLength={80} defaultValue={v.nome} required />
      <Campo
        rotulo="Nome de usuário"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        maxLength={24}
        defaultValue={v.username}
        required
      />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" defaultValue={v.email} required />
      <Campo rotulo="Bio" dica="Até 160 caracteres.">
        <textarea name="bio" rows={3} maxLength={160} defaultValue={v.bio} className="campo" />
      </Campo>
      <ErroFormulario>{estado?.erro}</ErroFormulario>
      <div className="flex flex-wrap gap-3">
        <button className="botao botao-rosa" disabled={enviando}>
          {enviando ? "Salvando…" : "Salvar alterações"}
        </button>
        <Link href="/perfil" className="botao botao-contorno">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
