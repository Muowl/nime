"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";

type Aviso = { id: number; texto: string; desfazer?: () => void };
type Avisar = (texto: string, desfazer?: () => void) => void;

const Contexto = createContext<Avisar>(() => {});

export const useAvisar = () => use(Contexto);

/** Uma mensagem por vez, no rodapé, com a chance de desfazer. */
export function Avisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const avisar = useCallback<Avisar>((texto, desfazer) => {
    setAviso((anterior) => ({ id: (anterior?.id ?? 0) + 1, texto, desfazer }));
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const relogio = setTimeout(() => setAviso(null), 7000);
    return () => clearTimeout(relogio);
  }, [aviso]);

  return (
    <Contexto value={avisar}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-5">
        {aviso && (
          <div
            key={aviso.id}
            className="pointer-events-auto flex animate-aviso items-center gap-4 rounded-md bg-texto py-2 pr-2 pl-4 text-fundo"
          >
            <p>{aviso.texto}</p>
            {aviso.desfazer && (
              <button
                type="button"
                className="min-h-9 rounded-sm bg-fundo px-3 font-semibold text-texto hover:bg-superficie"
                onClick={() => {
                  aviso.desfazer?.();
                  setAviso(null);
                }}
              >
                Desfazer
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto>
  );
}
