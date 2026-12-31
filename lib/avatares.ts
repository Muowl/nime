/** Uma foto de perfil: um arquivo de public/avatares ou a URL da imagem de um personagem favorito. */
export type Avatar = { arquivo: string; nome: string };

/** O mesmo padrão da coluna users.imagem_perfil. */
export const AVATAR_PADRAO = "hikaru.jpg";

/** Imagens de perfil disponíveis em public/avatares. */
export const AVATARES: readonly Avatar[] = [
  { arquivo: "hikaru.jpg", nome: "Hikaru" },
  { arquivo: "frieren.jpg", nome: "Frieren" },
  { arquivo: "anya.jpg", nome: "Anya" },
  { arquivo: "yor.png", nome: "Yor" },
  { arquivo: "gon.jpg", nome: "Gon" },
  { arquivo: "killua.jpg", nome: "Killua" },
  { arquivo: "hisoka.jpg", nome: "Hisoka" },
  { arquivo: "denji.jpg", nome: "Denji" },
  { arquivo: "makima.jpg", nome: "Makima" },
  { arquivo: "kurisu.jpg", nome: "Kurisu" },
  { arquivo: "emilia.jpg", nome: "Emilia" },
  { arquivo: "saitama.jpg", nome: "Saitama" },
  { arquivo: "sakamoto.jpg", nome: "Sakamoto" },
  { arquivo: "sungjinwoo.png", nome: "Sung Jinwoo" },
  { arquivo: "bagre.jpg", nome: "Bagre" },
  { arquivo: "mickeymouse1.png", nome: "Mickey" },
];

/** As fotos que os favoritos oferecem, sem quem só tem a imagem genérica da AniList. */
export const avataresDosFavoritos = (favoritos: { nome: string; imagem: string | null }[]): Avatar[] =>
  favoritos.flatMap(({ nome, imagem }) =>
    imagem && !imagem.endsWith("/default.jpg") ? [{ arquivo: imagem, nome }] : [],
  );

export const urlAvatar = (arquivo: string) => (arquivo.startsWith("https://") ? arquivo : `/avatares/${arquivo}`);
