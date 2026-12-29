"use client";

import { useRef, useTransition } from "react";
import { remover } from "@/lib/acoes/lista";

export function Remover({ id, nome }: { id: number; nome: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [removendo, iniciar] = useTransition();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="botao text-lilas underline underline-offset-4 hover:text-claro"
      >
        Remover da lista
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-remover"
        className="m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded-md bg-claro p-6 text-roxo backdrop:bg-roxo/80"
      >
        <h2 id="titulo-remover" className="text-xl font-bold">
          Remover {nome}?
        </h2>
        <p className="mt-2">O progresso, a nota e as anotações deste título serão apagados.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={removendo}
            onClick={() => iniciar(() => remover(id))}
            className="botao bg-rosa-botao text-white hover:bg-roxo"
          >
            {removendo ? "Removendo…" : "Remover da lista"}
          </button>
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className="botao border-2 border-roxo hover:bg-roxo hover:text-claro"
          >
            Manter
          </button>
        </div>
      </dialog>
    </>
  );
}
