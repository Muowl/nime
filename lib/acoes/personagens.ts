"use server";

import { revalidatePath } from "next/cache";
import { AniListIndisponivel, obterPersonagem } from "../anilist";
import { adicionarPersonagem, MAXIMO_DE_PERSONAGENS, removerPersonagem } from "../personagens";
import { exigirUsuario } from "../sessao";

export async function adicionarPersonagemFavorito(anilistId: number): Promise<{ erro?: string }> {
  const usuario = await exigirUsuario();
  const id = Number(anilistId);
  if (!Number.isSafeInteger(id) || id < 1) return { erro: "Personagem inválido." };

  let personagem;
  try {
    personagem = await obterPersonagem(id);
  } catch (e) {
    if (e instanceof AniListIndisponivel) return { erro: "A AniList não respondeu. Tente novamente em instantes." };
    throw e;
  }
  if (!personagem) return { erro: "Esse personagem não foi encontrado na AniList." };

  const resultado = await adicionarPersonagem(usuario.id, {
    anilistId: personagem.anilistId,
    nome: personagem.nome,
    obra: personagem.obra,
    imagem: personagem.imagem,
  });

  if (resultado === "limite") {
    return { erro: `Você já escolheu o máximo de ${MAXIMO_DE_PERSONAGENS} personagens favoritos.` };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function removerPersonagemFavorito(anilistId: number): Promise<{ perdeuFoto: boolean }> {
  const usuario = await exigirUsuario();
  const id = Number(anilistId);
  if (!Number.isSafeInteger(id) || id < 1) return { perdeuFoto: false };
  const perdeuFoto = await removerPersonagem(usuario.id, id);
  revalidatePath("/", "layout");
  return { perdeuFoto };
}
