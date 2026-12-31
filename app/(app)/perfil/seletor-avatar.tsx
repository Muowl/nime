"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useOptimistic, useRef, useState } from "react";
import { useAvisar } from "@/components/avisos";
import { trocarAvatar } from "@/lib/acoes/conta";
import { AVATARES, urlAvatar, type Avatar } from "@/lib/avatares";

export function SeletorAvatar({ avatar, favoritos }: { avatar: string; favoritos: Avatar[] }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const avisar = useAvisar();
  const [avatarAtual, setAvatarOtimista] = useOptimistic(avatar, (_, novo: string) => novo);
  const [selecionado, setSelecionado] = useState(avatar);

  function abrir() {
    setSelecionado(avatarAtual);
    dialogo.current?.showModal();
  }

  function aplicar(novo: string) {
    startTransition(async () => {
      setAvatarOtimista(novo);
      await trocarAvatar(novo);
    });
  }

  function salvar() {
    const anterior = avatarAtual;
    dialogo.current?.close();
    if (selecionado === anterior) return;
    aplicar(selecionado);
    avisar("Foto de perfil atualizada.", () => aplicar(anterior));
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label="Trocar foto de perfil"
        title="Trocar foto de perfil"
        className="group relative size-44 shrink-0 rounded-full"
      >
        <Image
          src={urlAvatar(avatarAtual)}
          alt=""
          width={208}
          height={208}
          preload
          className="size-full rounded-full object-cover object-rosto ring-4 ring-transparent transition-colors group-hover:ring-roxo-claro"
        />
        <span
          aria-hidden
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-roxo/70 text-sm font-semibold text-claro opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-6 text-verde">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.862 3.487a2.1 2.1 0 1 1 2.97 2.97L7.5 18.79l-4 1 1-4 12.362-12.303Z"
            />
          </svg>
          Trocar foto
        </span>
        <span
          aria-hidden
          className="absolute right-2 bottom-2 flex size-10 items-center justify-center rounded-full border-2 border-roxo-claro bg-roxo-medio text-claro transition-colors group-hover:border-verde group-hover:bg-roxo group-hover:text-verde"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.862 3.487a2.1 2.1 0 1 1 2.97 2.97L7.5 18.79l-4 1 1-4 12.362-12.303Z"
            />
          </svg>
        </span>
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="titulo-avatar"
        onClick={(e) => {
          if (e.target === dialogo.current) dialogo.current?.close();
        }}
        className="m-auto w-[min(30rem,calc(100vw-2.5rem))] rounded-md border-2 border-roxo-claro bg-roxo-medio p-0 text-left text-claro backdrop:bg-roxo/80"
      >
        <div className="p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="titulo-avatar" className="font-display text-2xl">
              Trocar foto de perfil
            </h2>
            <button
              type="button"
              onClick={() => dialogo.current?.close()}
              aria-label="Fechar"
              className="flex size-10 items-center justify-center rounded-md text-lilas transition-colors hover:bg-roxo hover:text-claro"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <p className="mt-1 text-sm text-lilas">Escolha uma imagem para o seu perfil.</p>

          <h3 className="mt-5 mb-2 font-semibold">Seus personagens favoritos</h3>
          {favoritos.length > 0 ? (
            <OpcoesDeFoto avatares={favoritos} selecionado={selecionado} aoEscolher={setSelecionado} />
          ) : (
            <p className="text-sm text-lilas">
              <Link
                href="/perfil/personagens"
                className="font-semibold text-verde underline-offset-4 hover:underline"
              >
                Escolha personagens favoritos
              </Link>{" "}
              para usar a imagem de um deles aqui.
            </p>
          )}

          <h3 className="mt-5 mb-2 font-semibold">Imagens do Nime</h3>
          <OpcoesDeFoto avatares={AVATARES} selecionado={selecionado} aoEscolher={setSelecionado} />

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => dialogo.current?.close()} className="botao botao-contorno">
              Cancelar
            </button>
            <button type="button" onClick={salvar} disabled={selecionado === avatarAtual} className="botao botao-rosa">
              Salvar
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function OpcoesDeFoto({
  avatares,
  selecionado,
  aoEscolher,
}: {
  avatares: readonly Avatar[];
  selecionado: string;
  aoEscolher: (arquivo: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {avatares.map(({ arquivo, nome }) => {
        const ativo = selecionado === arquivo;
        return (
          <button
            key={arquivo}
            type="button"
            title={nome}
            aria-label={nome}
            aria-pressed={ativo}
            onClick={() => aoEscolher(arquivo)}
            className={`rounded-full border-4 transition-colors ${
              ativo ? "border-verde" : "border-transparent hover:border-roxo-claro"
            }`}
          >
            <Image
              src={urlAvatar(arquivo)}
              alt={nome}
              width={96}
              height={96}
              className="aspect-square w-full rounded-full object-cover object-rosto"
            />
          </button>
        );
      })}
    </div>
  );
}
