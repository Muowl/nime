"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { CampoArroba } from "@/components/campo-arroba";
import { ErroFormulario } from "@/components/erro-formulario";
import { salvarPerfil } from "@/lib/acoes/conta";
import { AVATARES, urlAvatar, type Avatar } from "@/lib/avatares";
import type { Usuario } from "@/lib/sessao";

export function FormularioPerfil({ usuario, favoritos }: { usuario: Usuario; favoritos: Avatar[] }) {
  const [estado, acao, enviando] = useActionState(salvarPerfil, null);
  const v = estado?.valores ?? usuario;

  return (
    <form action={acao} className="max-w-2xl space-y-6">
      <fieldset key={v.avatar}>
        <legend className="mb-3 font-semibold">Imagem</legend>
        {favoritos.length > 0 && (
          <>
            <p className="mb-2 text-sm text-suave">Seus personagens favoritos</p>
            <OpcoesDeFoto avatares={favoritos} atual={v.avatar} />
            <p className="mt-5 mb-2 text-sm text-suave">Imagens do Nime</p>
          </>
        )}
        <OpcoesDeFoto avatares={AVATARES} atual={v.avatar} />
        {favoritos.length === 0 && (
          <p className="mt-3 text-sm text-suave">
            Os seus{" "}
            <Link
              href="/perfil/personagens"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              personagens favoritos
            </Link>{" "}
            também podem ser a sua foto.
          </p>
        )}
      </fieldset>
      <Campo rotulo="Nome" name="nome" autoComplete="name" maxLength={80} defaultValue={v.nome} required />
      <CampoArroba inicial={v.username} atual={usuario.username} />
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

function OpcoesDeFoto({ avatares, atual }: { avatares: readonly Avatar[]; atual: string }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
      {avatares.map(({ arquivo, nome }) => (
        <label
          key={arquivo}
          title={nome}
          className="rounded-full border-4 border-transparent transition-colors has-checked:border-progresso has-focus-visible:outline-3 has-focus-visible:outline-azul hover:border-borda has-checked:hover:border-progresso"
        >
          <input type="radio" name="avatar" value={arquivo} defaultChecked={atual === arquivo} className="sr-only" />
          <Image
            src={urlAvatar(arquivo)}
            alt={nome}
            width={96}
            height={96}
            className="aspect-square w-full rounded-full object-cover object-rosto"
          />
        </label>
      ))}
    </div>
  );
}
