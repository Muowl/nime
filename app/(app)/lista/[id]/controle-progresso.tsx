"use client";

import { Trilha } from "@/components/trilha";
import { useProgresso } from "@/components/use-progresso";
import { textoProgresso, vocabulario, type Exemplar } from "@/lib/exemplar";

export function ControleProgresso({ item }: { item: Exemplar }) {
  const { assistido, concluido, avancar, voltar } = useProgresso(item);
  const { unidade, feito } = vocabulario(item.tipo);

  return (
    <div className="mt-8 max-w-xl">
      <Trilha assistido={assistido} total={item.total} className="mb-3 text-verde" />
      <p className="text-lg font-semibold tabular-nums">{textoProgresso({ ...item, assistido })}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={avancar} disabled={concluido} className="botao botao-rosa">
          {concluido ? "Concluído" : `Marcar ${unidade} ${assistido + 1} como ${feito}`}
        </button>
        {assistido > 0 && (
          <button type="button" onClick={voltar} className="botao botao-contorno">
            Voltar um
          </button>
        )}
      </div>
    </div>
  );
}
