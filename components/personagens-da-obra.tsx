import Link from "next/link";
import { BotaoFavoritar } from "@/components/botao-favoritar";
import { CapaPersonagem } from "@/components/capa-personagem";
import { AniListIndisponivel, obterPersonagensDaObra, type PersonagemDaObra } from "@/lib/anilist";
import { listarPersonagens, MAXIMO_DE_PERSONAGENS } from "@/lib/personagens";

export async function PersonagensDaObra({ anilistId, usuarioId }: { anilistId: number; usuarioId: number }) {
  let personagens: PersonagemDaObra[];
  let favoritos;
  try {
    [personagens, favoritos] = await Promise.all([obterPersonagensDaObra(anilistId), listarPersonagens(usuarioId)]);
  } catch (e) {
    if (e instanceof AniListIndisponivel) return null;
    throw e;
  }

  if (personagens.length === 0) return null;

  const favoritosIds = new Set(favoritos.map((p) => p.anilistId));
  const cheio = favoritos.length >= MAXIMO_DE_PERSONAGENS;

  return (
    <section className="mt-10" aria-labelledby="titulo-personagens-obra">
      <h2 id="titulo-personagens-obra" className="text-xl font-bold">
        Personagens
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {personagens.map((p) => (
          <li
            key={p.anilistId}
            className="flex items-center gap-3 rounded-md border border-roxo-claro/25 bg-roxo-medio/60 p-2.5"
          >
            <Link href={`/personagens/${p.anilistId}`} className="group flex min-w-0 flex-1 items-center gap-3">
              <CapaPersonagem nome={p.nome} imagem={p.imagem} sizes="56px" className="w-14" />
              <span className="min-w-0">
                <span className="line-clamp-2 leading-snug font-semibold group-hover:underline">{p.nome}</span>
                <span
                  className={`mt-0.5 block text-xs ${p.papel === "principal" ? "font-semibold text-verde" : "text-lilas"}`}
                >
                  {p.papel === "principal" ? "Protagonista" : "Secundário"}
                </span>
              </span>
            </Link>
            <BotaoFavoritar
              anilistId={p.anilistId}
              nome={p.nome}
              favorito={favoritosIds.has(p.anilistId)}
              cheio={cheio}
              compacto
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
