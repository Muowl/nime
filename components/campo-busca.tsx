"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { filtrarAproximado, type Sugestao } from "@/lib/busca-aproximada";

export type ItemBuscaLocal = Sugestao & { termos: string[] };

const cacheRemoto = new Map<string, Sugestao[]>();

type Props = {
  name?: string;
  placeholder: string;
  ariaLabel: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (valor: string) => void;
  /** Busca remota em /api/sugestoes (anime, manga, personagem ou pessoas). */
  tipoRemoto?: "anime" | "manga" | "personagem" | "pessoas";
  /** Sugestões locais instantâneas (usado na lista pessoal e de amigos). */
  itensLocais?: ItemBuscaLocal[];
  required?: boolean;
  maxLength?: number;
  autoCapitalize?: string;
  autoCorrect?: string;
  spellCheck?: boolean;
  className?: string;
  /** Envia o formulário pai automaticamente ao clicar em uma sugestão. */
  enviarAoEscolher?: boolean;
};

export function CampoBusca({
  name,
  placeholder,
  ariaLabel,
  defaultValue = "",
  value,
  onValueChange,
  tipoRemoto,
  itensLocais,
  required,
  maxLength,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  className = "",
  enviarAoEscolher = false,
}: Props) {
  const controlado = value !== undefined;
  const [interno, setInterno] = useState(defaultValue);
  const texto = controlado ? value : interno;

  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [resultado, setResultado] = useState<{ chave: string; lista: Sugestao[] } | null>(null);

  const listaId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const locais = useMemo(() => {
    if (!itensLocais) return [];
    const limpo = texto.trim();
    if (!limpo) return [];
    return filtrarAproximado(itensLocais, limpo, (i) => i.termos, 6);
  }, [itensLocais, texto]);

  const limpo = texto.trim();
  const minimoRemoto = tipoRemoto === "pessoas" ? 1 : 2;
  const chaveRemota =
    tipoRemoto && limpo.replace(/^@+/, "").length >= minimoRemoto
      ? `${tipoRemoto}:${limpo.toLowerCase()}`
      : null;

  const emCache = chaveRemota ? cacheRemoto.get(chaveRemota) : undefined;
  const remotas = chaveRemota
    ? (emCache ?? (resultado?.chave === chaveRemota ? resultado.lista : []))
    : [];
  const carregando = Boolean(chaveRemota && !emCache && resultado?.chave !== chaveRemota);

  useEffect(() => {
    if (!tipoRemoto || !chaveRemota || cacheRemoto.has(chaveRemota)) return;

    const controlador = new AbortController();
    const relogio = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/sugestoes?tipo=${encodeURIComponent(tipoRemoto)}&q=${encodeURIComponent(limpo)}`,
          { signal: controlador.signal },
        );
        if (!res.ok) {
          setResultado({ chave: chaveRemota, lista: [] });
          return;
        }
        const dados = (await res.json()) as { sugestoes?: Sugestao[] };
        const lista = dados.sugestoes ?? [];
        cacheRemoto.set(chaveRemota, lista);
        setResultado({ chave: chaveRemota, lista });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setResultado({ chave: chaveRemota, lista: [] });
      }
    }, 220);

    return () => {
      clearTimeout(relogio);
      controlador.abort();
    };
  }, [chaveRemota, limpo, tipoRemoto]);

  useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("mousedown", aoClicarFora);
    return () => document.removeEventListener("mousedown", aoClicarFora);
  }, []);

  const sugestoes = itensLocais ? locais : remotas;
  const mostrarMenu = aberto && texto.trim().length > 0 && (sugestoes.length > 0 || carregando);

  function atualizarTexto(novo: string) {
    if (!controlado) setInterno(novo);
    onValueChange?.(novo);
    setAtivo(-1);
    setAberto(true);
  }

  function escolher(sugestao: Sugestao) {
    if (!controlado) setInterno(sugestao.valor);
    onValueChange?.(sugestao.valor);
    setAberto(false);
    setAtivo(-1);

    if (enviarAoEscolher && inputRef.current) {
      // Atualiza o valor no DOM imediatamente antes de enviar o formulário.
      inputRef.current.value = sugestao.valor;
      inputRef.current.form?.requestSubmit();
    }
  }

  function aoTeclar(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!mostrarMenu || sugestoes.length === 0) {
      if (e.key === "Escape") setAberto(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => (i + 1) % sugestoes.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => (i <= 0 ? sugestoes.length - 1 : i - 1));
    } else if (e.key === "Enter" && ativo >= 0) {
      e.preventDefault();
      escolher(sugestoes[ativo]);
    } else if (e.key === "Escape") {
      setAberto(false);
      setAtivo(-1);
    }
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <input
        ref={inputRef}
        type="search"
        name={name}
        role="combobox"
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={mostrarMenu}
        aria-controls={mostrarMenu ? listaId : undefined}
        aria-activedescendant={ativo >= 0 && sugestoes[ativo] ? `${listaId}-${ativo}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={texto}
        onChange={(e) => atualizarTexto(e.target.value)}
        onFocus={() => setAberto(true)}
        onKeyDown={aoTeclar}
        required={required}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        spellCheck={spellCheck}
        className="campo"
      />

      {mostrarMenu && (
        <div
          id={listaId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-md border-2 border-roxo-claro bg-roxo-medio shadow-lg"
        >
          {sugestoes.length === 0 && carregando ? (
            <p className="px-3 py-2.5 text-sm text-lilas">Buscando sugestões…</p>
          ) : (
            <ul className="divide-y divide-roxo-claro/15 py-1">
              {sugestoes.map((s, indice) => {
                const selecionado = indice === ativo;
                return (
                  <li
                    key={s.id}
                    id={`${listaId}-${indice}`}
                    role="option"
                    aria-selected={selecionado}
                    onMouseEnter={() => setAtivo(indice)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      escolher(s);
                    }}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${
                      selecionado ? "bg-roxo text-claro" : "text-claro hover:bg-roxo"
                    }`}
                  >
                    {s.imagem ? (
                      <Image
                        src={s.imagem}
                        alt=""
                        width={40}
                        height={s.redonda ? 40 : 56}
                        className={
                          s.redonda
                            ? "size-9 shrink-0 rounded-full object-cover object-rosto"
                            : "h-11 w-8 shrink-0 rounded-xs object-cover"
                        }
                      />
                    ) : (
                      <span
                        aria-hidden
                        className={`flex shrink-0 items-center justify-center bg-roxo font-display text-sm text-roxo-claro ${
                          s.redonda ? "size-9 rounded-full" : "h-11 w-8 rounded-xs"
                        }`}
                      >
                        {[...s.titulo][0]?.toUpperCase()}
                      </span>
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{s.titulo}</span>
                      {s.subtitulo && <span className="block truncate text-xs text-lilas">{s.subtitulo}</span>}
                    </span>

                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden
                      className={`size-4 shrink-0 ${selecionado ? "text-verde" : "text-lilas/70"}`}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 14 14 6m0 0H8m6 0v6" />
                    </svg>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
