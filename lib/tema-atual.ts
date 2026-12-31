import "server-only";
import { cookies } from "next/headers";
import { lerTema, type Tema } from "./tema";

export const COOKIE_TEMA = "nime_tema";

/** Fica em um cookie para o HTML já sair com o tema certo, inclusive no login. Vale para o navegador, não para a conta. */
export async function temaAtual(): Promise<Tema> {
  return lerTema((await cookies()).get(COOKIE_TEMA)?.value);
}
