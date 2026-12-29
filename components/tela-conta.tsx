import type { ReactNode } from "react";

/** Login e cadastro: faixa lilás no topo com a chamada e o formulário abaixo, com medidas fixas. */
export function TelaConta({ chamada, children }: { chamada: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh min-w-fit content-start">
      <div className="faixa flex flex-col justify-between gap-10 px-10 py-6">
        <p className="font-display text-2xl">nime</p>
        <h1 className="max-w-[9ch] font-display text-5xl leading-[1.02]">{chamada}</h1>
      </div>
      <div className="flex items-center px-10 py-10">
        <div className="w-full min-w-[20rem] max-w-md">{children}</div>
      </div>
    </main>
  );
}
