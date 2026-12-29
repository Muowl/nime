import Image from "next/image";

/** Capa da obra. Sem imagem, a inicial do nome ocupa o lugar. O tamanho vem de `className`. */
export function Capa({
  nome,
  imagem,
  sizes,
  className = "",
  prioridade = false,
}: {
  nome: string;
  imagem: string | null;
  sizes: string;
  className?: string;
  prioridade?: boolean;
}) {
  return (
    <div className={`relative aspect-[2/3] shrink-0 overflow-hidden rounded-sm bg-roxo-medio ${className}`}>
      {imagem ? (
        <Image src={imagem} alt="" fill sizes={sizes} preload={prioridade} className="object-cover" />
      ) : (
        <svg viewBox="0 0 40 60" aria-hidden className="size-full">
          <text x="20" y="38" textAnchor="middle" className="fill-roxo-claro font-display text-[24px]">
            {[...nome][0]?.toUpperCase()}
          </text>
        </svg>
      )}
    </div>
  );
}
