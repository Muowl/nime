import { Avisos } from "@/components/avisos";
import { Cabecalho } from "@/components/cabecalho";
import { contarPedidos } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();
  return (
    <Avisos>
      <Cabecalho usuario={usuario} pedidos={await contarPedidos(usuario.id)} />
      <main className="pb-24">{children}</main>
    </Avisos>
  );
}
