import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/sessao";

export default async function LayoutConta({ children }: { children: React.ReactNode }) {
  if (await usuarioAtual()) redirect("/");
  return children;
}
