"use client";

import { startTransition, useState } from "react";
import { salvarTema } from "@/lib/acoes/tema";
import { lerTema, TEMAS, type Tema } from "@/lib/tema";

export function SeletorTema({ inicial }: { inicial: Tema }) {
  // Ao voltar pelo histórico, "inicial" pode ser de antes da troca; o <html> tem sempre o tema em uso.
  const [tema, setTema] = useState(() =>
    typeof document === "undefined" ? inicial : lerTema(document.documentElement.dataset.tema),
  );

  function escolher(novo: Tema) {
    setTema(novo);
    // Troca na hora; o cookie confirma em seguida.
    document.documentElement.setAttribute("data-tema", novo);
    startTransition(() => salvarTema(novo));
  }

  return (
    <div role="radiogroup" aria-labelledby="titulo-tema" className="mt-2 grid grid-cols-3 gap-1 rounded-md bg-rebaixo p-1">
      {TEMAS.map(({ valor, nome }) => (
        <label
          key={valor}
          className="flex min-h-10 items-center justify-center rounded-sm text-sm font-semibold text-suave transition-colors hover:text-texto has-checked:bg-roxo-claro has-checked:text-roxo has-focus-visible:outline-3 has-focus-visible:outline-azul"
        >
          <input
            type="radio"
            name="tema"
            value={valor}
            checked={tema === valor}
            onChange={() => escolher(valor)}
            className="sr-only"
          />
          {nome}
        </label>
      ))}
    </div>
  );
}
