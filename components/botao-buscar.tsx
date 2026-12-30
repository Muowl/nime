"use client";

import { useFormStatus } from "react-dom";

export function BotaoBuscar() {
  const { pending } = useFormStatus();
  return (
    <button className="botao botao-rosa" disabled={pending}>
      {pending ? "Buscando…" : "Buscar"}
    </button>
  );
}
