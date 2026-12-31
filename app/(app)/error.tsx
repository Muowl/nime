"use client";

export default function Erro({ reset }: { reset: () => void }) {
  return (
    <div className="max-w-xl px-5 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl">Esta tela não carregou</h1>
      <p className="mt-4 text-suave">Nada da sua lista foi perdido. Tente carregar de novo.</p>
      <button type="button" onClick={reset} className="botao botao-rosa mt-8">
        Tentar de novo
      </button>
    </div>
  );
}
