"use client";

import { useRef, useTransition } from "react";
import { desfazer } from "@/lib/acoes/amizade";

export function Desfazer({ id, nome }: { id: number; nome: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [desfazendo, iniciar] = useTransition();

  return (
    <>
      <button type="button" onClick={() => dialogo.current?.showModal()} className="botao botao-contorno">
        Desfazer amizade
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-desfazer"
        className="m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded-md bg-claro p-6 text-roxo backdrop:bg-roxo/80"
      >
        <h2 id="titulo-desfazer" className="text-xl font-bold">
          Desfazer a amizade com {nome}?
        </h2>
        <p className="mt-2">Vocês deixam de ver a lista um do outro.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={desfazendo}
            onClick={() => iniciar(() => desfazer(id))}
            className="botao bg-rosa-botao text-white hover:bg-roxo"
          >
            {desfazendo ? "Desfazendo…" : "Desfazer amizade"}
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
