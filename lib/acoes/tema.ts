"use server";

import { cookies } from "next/headers";
import { lerTema, type Tema } from "../tema";
import { COOKIE_TEMA } from "../tema-atual";

const ANO = 60 * 60 * 24 * 365;

export async function salvarTema(tema: Tema) {
  (await cookies()).set(COOKIE_TEMA, lerTema(tema), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ANO,
  });
}
