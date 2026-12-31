import Image from "next/image";

/** Capa da obra. Sem imagem, a inicial do nome ocupa o lugar. O tamanho vem de `className`. */
export function Capa({
  nome,
  imagem,
  sizes,
  className = "",
  prioridade = false,
  faixa,
}: {
  nome: string;
  imagem: string | null;
  sizes: string;
  className?: string;
  prioridade?: boolean;
  /** Aviso curto sobre a imagem, no rodapé dela. */
  faixa?: string;
}) {
  return (
    <div className={`relative aspect-[2/3] shrink-0 overflow-hidden rounded-sm bg-superficie after:absolute after:inset-0 after:rounded-sm after:inset-ring after:inset-ring-contorno ${className}`}>
      {imagem ? (
        <>
          <Image src={imagem} alt="" fill sizes={sizes} preload={prioridade} className="object-cover" />
          {faixa && (
            <span className="absolute inset-x-0 bottom-0 bg-claro/90 px-0.5 py-0.5 text-center text-xs leading-tight font-bold text-roxo">
              {faixa}
            </span>
          )}
        </>
      ) : (
        <svg viewBox="0 0 40 60" aria-hidden className="size-full">
          <text x="20" y="38" textAnchor="middle" className="fill-borda font-display text-[24px]">
            {[...nome][0]?.toUpperCase()}
          </text>
        </svg>
      )}
    </div>
  );
}
