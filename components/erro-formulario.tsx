export function ErroFormulario({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md bg-claro px-4 py-3 font-semibold text-roxo">
      {children}
    </p>
  );
}
