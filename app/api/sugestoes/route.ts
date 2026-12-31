import { NextResponse, type NextRequest } from "next/server";
import { AniListIndisponivel, sugerirObras, sugerirPersonagens } from "@/lib/anilist";
import { imagemDePersonagem, urlAvatar } from "@/lib/avatares";
import { filtrarAproximado, type Sugestao } from "@/lib/busca-aproximada";
import { listarUsuariosParaSugestao } from "@/lib/pessoas";
import { usuarioAtual } from "@/lib/sessao";

export async function GET(req: NextRequest) {
  const usuario = await usuarioAtual();
  if (!usuario) return NextResponse.json({ sugestoes: [] }, { status: 401 });

  const tipo = req.nextUrl.searchParams.get("tipo") ?? "anime";
  const termo = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (!termo) return NextResponse.json({ sugestoes: [] });

  try {
    if (tipo === "pessoas") {
      const limpo = termo.replace(/^@+/, "");
      if (!limpo) return NextResponse.json({ sugestoes: [] });
      const todos = await listarUsuariosParaSugestao();
      const encontrados = filtrarAproximado(todos, limpo, (u) => [u.arroba, u.nome], 6);
      const sugestoes: Sugestao[] = encontrados.map((u) => ({
        id: String(u.id),
        titulo: u.nome,
        subtitulo: `@${u.arroba}`,
        imagem: urlAvatar(u.avatar),
        redonda: true,
        valor: `@${u.arroba}`,
      }));
      return NextResponse.json({ sugestoes });
    }

    if (termo.length < 2) return NextResponse.json({ sugestoes: [] });

    if (tipo === "personagem") {
      const lista = await sugerirPersonagens(termo);
      const filtrados = filtrarAproximado(lista, termo, (p) => [p.nome, ...(p.obra ? [p.obra] : [])], 6);
      const finais = filtrados.length > 0 ? filtrados : lista.slice(0, 6);
      const sugestoes: Sugestao[] = finais.map((p) => ({
        id: String(p.anilistId),
        titulo: p.nome,
        subtitulo: p.obra ?? undefined,
        imagem: imagemDePersonagem(p.imagem),
        valor: p.nome,
      }));
      return NextResponse.json({ sugestoes });
    }

    const midia = tipo === "manga" ? "manga" : "anime";
    const obras = await sugerirObras(termo, midia);
    const filtradas = filtrarAproximado(obras, termo, (o) => [o.nome, ...(o.nomeRomaji ? [o.nomeRomaji] : [])], 6);
    const finais = filtradas.length > 0 ? filtradas : obras.slice(0, 6);
    const sugestoes: Sugestao[] = finais.map((o) => ({
      id: String(o.anilistId),
      titulo: o.nome,
      subtitulo: o.ano ? `${o.tipo} · ${o.ano}` : o.tipo,
      imagem: o.imagem,
      valor: o.nome,
    }));
    return NextResponse.json({ sugestoes });
  } catch (e) {
    if (e instanceof AniListIndisponivel) return NextResponse.json({ sugestoes: [] });
    throw e;
  }
}
