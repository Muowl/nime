import type { ReactNode } from "react";

/** Login e cadastro: a faixa lilás com a chamada de um lado, o formulário do outro. */
export function TelaConta({ chamada, children }: { chamada: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh content-start lg:grid-cols-[1.15fr_1fr] lg:content-stretch">
      <div className="faixa flex flex-col justify-between gap-10 px-5 py-6 sm:px-10 lg:p-14">
        <p className="font-display text-2xl">nime</p>
        <h1 className="max-w-[9ch] font-display text-[clamp(2.75rem,7.2vw,6.5rem)] leading-[1.02]">{chamada}</h1>
      </div>
      <div className="flex items-center px-5 py-10 sm:px-10 lg:p-14">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </main>
  );
}
