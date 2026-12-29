// Até este total, cada episódio ganha a própria célula. Acima disso elas virariam riscos.
const MAXIMO_DE_CELULAS = 60;

/** Progresso em células, uma por episódio. É só visual: o texto ao lado diz o mesmo. */
export function Trilha({
  assistido,
  total,
  className = "",
}: {
  assistido: number;
  total: number | null;
  className?: string;
}) {
  // Sem total não há proporção a mostrar: as listras dizem que há progresso, sem sugerir quanto falta.
  if (total === null) {
    return (
      <div aria-hidden className={`h-3 bg-(--trilha-vazia) ${className}`}>
        {assistido > 0 && <div className="h-full bg-[repeating-linear-gradient(-45deg,currentColor_0_5px,transparent_5px_10px)]" />}
      </div>
    );
  }

  if (total > MAXIMO_DE_CELULAS) {
    return (
      <div aria-hidden className={`h-3 bg-(--trilha-vazia) ${className}`}>
        <div
          className="h-full origin-left bg-current transition-transform duration-300"
          style={{ transform: `scaleX(${Math.min(assistido / total, 1)})` }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden className={`flex h-3 gap-[3px] ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`max-w-6 flex-1 transition-colors duration-300 ${i < assistido ? "bg-current" : "bg-(--trilha-vazia)"}`}
        />
      ))}
    </div>
  );
}
