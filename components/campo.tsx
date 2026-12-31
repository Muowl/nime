import type { ComponentProps, ReactNode } from "react";

/** Rótulo, campo e, se houver, uma dica curta logo abaixo. */
export function Campo({
  rotulo,
  dica,
  children,
  className = "",
  ...input
}: { rotulo: string; dica?: string; children?: ReactNode } & ComponentProps<"input">) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-1.5 block font-semibold">{rotulo}</span>
        {children ?? <input className="campo" {...input} />}
      </label>
      {dica && <p className="mt-1.5 text-sm text-suave">{dica}</p>}
    </div>
  );
}
