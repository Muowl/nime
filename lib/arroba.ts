/** O arroba de cada pessoa é o users.username, guardado sem o "@" e em minúsculas. */

export const TAMANHO_MAXIMO_DO_ARROBA = 24;

/** Aceita o que a pessoa digitar: "@Fulano" e "fulano" são o mesmo arroba. */
export const limparArroba = (digitado: string) => digitado.trim().replace(/^@+/, "").toLowerCase();

/** Espera um arroba já limpo. */
export function erroDeArroba(arroba: string) {
  if (arroba.length < 3 || arroba.length > TAMANHO_MAXIMO_DO_ARROBA) {
    return `O @ precisa ter de 3 a ${TAMANHO_MAXIMO_DO_ARROBA} caracteres.`;
  }
  if (!/^[a-z0-9_.]+$/.test(arroba)) return "O @ só aceita letras sem acento, números, pontos e sublinhados.";
  // Um ponto na ponta se confunde com a pontuação da frase quando alguém é citado.
  if (/^\.|\.$|\.\./.test(arroba)) return "No @, o ponto só pode ficar entre dois outros caracteres.";
}
