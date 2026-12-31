export function ErroFormulario({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md bg-texto px-4 py-3 font-semibold text-fundo">
      {children}
    </p>
  );
}
