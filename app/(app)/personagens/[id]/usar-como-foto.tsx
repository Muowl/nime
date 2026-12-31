"use client";

import { startTransition, useTransition } from "react";
import { useAvisar } from "@/components/avisos";
import { trocarAvatar } from "@/lib/acoes/conta";

export function UsarComoFoto({ arquivo, atual }: { arquivo: string; atual: string }) {
  const [pendente, iniciar] = useTransition();
  const avisar = useAvisar();
  const emUso = arquivo === atual;

  function usar() {
    iniciar(async () => {
      await trocarAvatar(arquivo);
      avisar("Foto de perfil atualizada.", () => startTransition(() => trocarAvatar(atual)));
    });
  }

  return (
    <button
      type="button"
      disabled={pendente || emUso}
      onClick={usar}
      className="botao botao-contorno mt-2.5 min-h-9 w-full px-3 py-1 text-sm"
    >
      {emUso ? "É a sua foto de perfil" : pendente ? "Trocando…" : "Usar como foto de perfil"}
    </button>
  );
}
