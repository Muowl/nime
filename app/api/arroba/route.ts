import { erroDeArroba, limparArroba } from "@/lib/arroba";
import { db } from "@/lib/db";

/** Diz se um arroba está livre. É só um aviso: quem garante que ele é único é o banco, ao salvar. */
export async function GET(request: Request) {
  const arroba = limparArroba(new URL(request.url).searchParams.get("nome") ?? "");
  if (erroDeArroba(arroba)) return Response.json({ livre: false }, { status: 400 });

  const { rows } = await db.execute({ sql: "SELECT 1 FROM users WHERE username = ?", args: [arroba] });
  return Response.json({ livre: rows.length === 0 });
}
