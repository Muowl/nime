/** Quantos pedidos de amizade esperam resposta. Some quando não há nenhum. */
export function ContadorPedidos({ total, className = "" }: { total: number; className?: string }) {
  if (total === 0) return null;
  return (
    <span
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-verde px-1.5 text-xs font-bold tabular-nums text-roxo ${className}`}
    >
      {total > 99 ? "99+" : total}
      <span className="sr-only">{total === 1 ? " pedido de amizade" : " pedidos de amizade"}</span>
    </span>
  );
}
