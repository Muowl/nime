"use client";

import { startTransition, useOptimistic } from "react";
import { mudarProgresso } from "@/lib/acoes/lista";
import { vocabulario, type Exemplar } from "@/lib/exemplar";
import { useAvisar } from "./avisos";

/** Progresso de um item: responde na hora e confirma com o servidor em seguida. */
export function useProgresso(item: Pick<Exemplar, "id" | "nome" | "tipo" | "assistido" | "total">) {
  const avisar = useAvisar();
  const [assistido, somar] = useOptimistic(item.assistido, (atual, passo: 1 | -1) => atual + passo);

  function mudar(passo: 1 | -1) {
    startTransition(async () => {
      somar(passo);
      await mudarProgresso(item.id, passo);
    });
  }

  function avancar() {
    const { unidade, feito } = vocabulario(item.tipo);
    const numero = assistido + 1;
    mudar(1);
    avisar(
      numero === item.total
        ? `${item.nome}: concluído.`
        : `${item.nome}: ${unidade} ${numero} marcado como ${feito}.`,
      () => mudar(-1),
    );
  }

  return {
    assistido,
    concluido: item.total !== null && assistido >= item.total,
    avancar,
    voltar: () => mudar(-1),
  };
}
