"use client";

import { useEffect, useId, useState } from "react";
import { erroDeArroba, limparArroba, TAMANHO_MAXIMO_DO_ARROBA } from "@/lib/arroba";
import { Campo } from "./campo";

type Situacao = { arroba: string; livre: boolean; texto: string };

/** Campo do arroba, que avisa se ele está livre enquanto a pessoa digita. */
export function CampoArroba({ inicial = "", atual }: { inicial?: string; /** O que já é da pessoa. */ atual?: string }) {
  const [digitado, setDigitado] = useState(inicial);
  const [situacao, setSituacao] = useState<Situacao | null>(null);
  const idDica = useId();

  const arroba = limparArroba(digitado);
  const mudou = arroba !== "" && arroba !== limparArroba(atual ?? "");
  // A resposta só vale para o arroba que foi conferido, não para o que veio depois.
  const conferido = mudou && situacao?.arroba === arroba ? situacao : null;

  useEffect(() => {
    if (!mudou) return;
    const controle = new AbortController();
    const relogio = setTimeout(async () => {
      const erro = erroDeArroba(arroba);
      if (erro) return setSituacao({ arroba, livre: false, texto: erro });
      try {
        const resposta = await fetch(`/api/arroba?nome=${encodeURIComponent(arroba)}`, { signal: controle.signal });
        if (!resposta.ok) return;
        const { livre } = (await resposta.json()) as { livre: boolean };
        setSituacao({ arroba, livre, texto: livre ? `@${arroba} está livre.` : `@${arroba} já está em uso.` });
      } catch {
        // Cancelado ou sem conexão: o servidor confere de novo ao salvar.
      }
    }, 400);
    return () => {
      clearTimeout(relogio);
      controle.abort();
    };
  }, [arroba, mudou]);

  return (
    <div>
      <Campo rotulo="Seu @">
        <span className="relative block">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-lilas">
            @
          </span>
          <input
            className="campo pl-9 lowercase"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            // Um a mais, para caber o "@" de quem cola o arroba inteiro.
            maxLength={TAMANHO_MAXIMO_DO_ARROBA + 1}
            value={digitado}
            onChange={(e) => setDigitado(e.target.value.replace(/^[\s@]+/, ""))}
            aria-describedby={idDica}
            aria-invalid={conferido ? !conferido.livre : undefined}
            required
          />
        </span>
      </Campo>
      <p
        id={idDica}
        role="status"
        className={`mt-1.5 text-sm ${conferido ? (conferido.livre ? "text-verde" : "font-semibold text-claro") : "text-lilas"}`}
      >
        {conferido?.texto ?? "Letras sem acento, números, pontos e sublinhados."}
      </p>
    </div>
  );
}
