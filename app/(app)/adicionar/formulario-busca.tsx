"use client";

import Form from "next/form";
import { useState } from "react";
import { BotaoBuscar } from "@/components/botao-buscar";
import { CampoBusca } from "@/components/campo-busca";
import type { Midia } from "@/lib/anilist";

export type TipoBuscaAdicionar = Midia | "personagem";

const OPCOES: [TipoBuscaAdicionar, string][] = [
  ["anime", "Anime"],
  ["manga", "Mangá, manhwa e manhua"],
  ["personagem", "Personagem"],
];

export function FormularioBuscaAdicionar({
  termoInicial,
  midiaInicial,
}: {
  termoInicial: string;
  midiaInicial: TipoBuscaAdicionar;
}) {
  const [midia, setMidia] = useState<TipoBuscaAdicionar>(midiaInicial);

  return (
    <Form action="/adicionar" className="mt-8 max-w-2xl">
      <div className="flex gap-3">
        <CampoBusca
          key={termoInicial}
          name="busca"
          ariaLabel="Nome do título ou personagem"
          placeholder="Nome do título ou personagem"
          defaultValue={termoInicial}
          tipoRemoto={midia}
          enviarAoEscolher
          required
          className="flex-1"
        />
        <BotaoBuscar />
      </div>
      <fieldset className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        <legend className="sr-only">O que procurar</legend>
        {OPCOES.map(([valor, nome]) => (
          <label key={valor} className="flex min-h-11 items-center gap-2.5">
            <input
              type="radio"
              name="midia"
              value={valor}
              checked={midia === valor}
              onChange={() => setMidia(valor)}
              className="marca"
            />
            {nome}
          </label>
        ))}
      </fieldset>
    </Form>
  );
}
