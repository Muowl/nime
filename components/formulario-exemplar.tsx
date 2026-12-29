"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { EstadoExemplar, ValoresExemplar } from "@/lib/acoes/lista";
import { CATEGORIAS, TIPOS, vocabulario, type Tipo } from "@/lib/exemplar";
import { Campo } from "./campo";
import { ErroFormulario } from "./erro-formulario";

const VAZIO: ValoresExemplar = {
  nome: "",
  tipo: "Anime",
  categorias: [],
  total: "",
  assistido: "",
  nota: "",
  notas: "",
};

type Props = {
  acao: (estado: EstadoExemplar, form: FormData) => Promise<EstadoExemplar>;
  inicial?: Partial<ValoresExemplar>;
  rotulo: string;
  voltarPara: string;
  /** Quando a obra vem da AniList, a ficha é fixa e a pessoa só preenche o que é dela. */
  obra?: { tipo: Tipo; total: number | null };
};

export function FormularioExemplar({ acao, inicial, rotulo, voltarPara, obra }: Props) {
  const [estado, enviar, enviando] = useActionState(acao, null);
  const valores = estado?.valores ?? { ...VAZIO, ...inicial };

  return (
    <form action={enviar} className="max-w-2xl space-y-6">
      {/* A chave remonta os campos quando o servidor devolve um erro, com o que a pessoa tinha digitado. */}
      <Campos key={JSON.stringify(valores)} valores={valores} obra={obra} />
      <ErroFormulario>{estado?.erro}</ErroFormulario>
      <div className="flex flex-wrap gap-3">
        <button className="botao botao-rosa" disabled={enviando}>
          {enviando ? "Salvando…" : rotulo}
        </button>
        <Link href={voltarPara} className="botao botao-contorno">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Campos({ valores, obra }: { valores: ValoresExemplar; obra: Props["obra"] }) {
  const [tipo, setTipo] = useState(obra?.tipo ?? (valores.tipo as Tipo));
  const { unidades, feitos } = vocabulario(tipo);

  return (
    <>
      {!obra && (
        <>
          <Campo rotulo="Nome" name="nome" defaultValue={valores.nome} maxLength={200} required />
          <Campo rotulo="Tipo">
            <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)} className="campo">
              {TIPOS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Campo>
          <fieldset>
            <legend className="mb-2 font-semibold">Categorias</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIAS.map((c) => (
                <label
                  key={c}
                  className="flex min-h-10 items-center rounded-md border-2 border-roxo-claro/60 px-3 text-lilas transition-colors has-checked:border-verde has-checked:bg-verde has-checked:text-roxo has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-azul hover:border-roxo-claro"
                >
                  <input
                    type="checkbox"
                    name="categorias"
                    value={c}
                    defaultChecked={valores.categorias.includes(c)}
                    className="sr-only"
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-6">
        <Campo
          rotulo={`${unidades[0].toUpperCase()}${unidades.slice(1)} ${feitos}`}
          dica={obra?.total ? `São ${obra.total} no total.` : undefined}
          name="assistido"
          type="number"
          inputMode="numeric"
          min={0}
          max={obra?.total ?? undefined}
          placeholder="0"
          defaultValue={valores.assistido}
        />
        {!obra && (
          <Campo
            rotulo={`Total de ${unidades}`}
            dica="Deixe em branco se ainda está em lançamento."
            name="total"
            type="number"
            inputMode="numeric"
            min={1}
            defaultValue={valores.total}
          />
        )}
        <Campo
          rotulo="Sua nota"
          dica="De 0 a 10. Opcional."
          name="nota"
          type="number"
          inputMode="decimal"
          min={0}
          max={10}
          step={0.1}
          defaultValue={valores.nota}
        />
      </div>

      <Campo rotulo="Anotações">
        <textarea name="notas" rows={4} maxLength={500} defaultValue={valores.notas} className="campo" />
      </Campo>
    </>
  );
}
