/** Imagens de perfil disponíveis em public/avatares. */
export const AVATARES = [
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
] as const;

export const urlAvatar = (arquivo: string) => `/avatares/${arquivo}`;
