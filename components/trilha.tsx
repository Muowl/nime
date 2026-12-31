// Até este total, cada episódio ganha a própria célula. Acima disso elas virariam riscos.
const MAXIMO_DE_CELULAS = 60;

/** Progresso em células, uma por episódio, com outra cor ao concluir. É só visual: o texto ao lado diz o mesmo. */
export function Trilha({
  assistido,
  total,
  className = "",
}: {
  assistido: number;
  total: number | null;
  className?: string;
}) {
  const cor = total !== null && assistido >= total ? "text-(--trilha-concluida)" : "text-(--trilha-cheia)";

  // Sem total não há proporção a mostrar: barra contínua com degradê no final indica progresso em aberto.
  if (total === null) {
    return (
      <div aria-hidden className={`h-3 bg-(--trilha-vazia) ${cor} ${className}`}>
        {assistido > 0 && <div className="h-full w-full bg-linear-to-r from-current from-70% to-transparent" />}
      </div>
    );
  }

  if (total > MAXIMO_DE_CELULAS) {
    return (
      <div aria-hidden className={`h-3 bg-(--trilha-vazia) ${cor} ${className}`}>
        <div
          className="h-full origin-left bg-current transition-transform duration-300"
          style={{ transform: `scaleX(${Math.min(assistido / total, 1)})` }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden className={`flex h-3 gap-[3px] ${cor} ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`max-w-6 flex-1 transition-colors duration-300 ${i < assistido ? "bg-current" : "bg-(--trilha-vazia)"}`}
        />
      ))}
    </div>
  );
}
