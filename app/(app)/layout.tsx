import { Avisos } from "@/components/avisos";
import { Cabecalho } from "@/components/cabecalho";
import { exigirUsuario } from "@/lib/sessao";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();
  return (
    <Avisos>
      <div className="min-w-fit">
        <Cabecalho usuario={usuario} />
        <main className="pb-24">{children}</main>
      </div>
    </Avisos>
  );
}
