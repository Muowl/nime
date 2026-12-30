"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

/** Botão de envio que trava enquanto o formulário dele está em andamento. */
export function BotaoAcao(props: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return <button {...props} disabled={pending} />;
}
