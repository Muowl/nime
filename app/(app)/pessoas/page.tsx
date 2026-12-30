import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import { Suspense } from "react";
import { BotaoBuscar } from "@/components/botao-buscar";
import { limparArroba, TAMANHO_MAXIMO_DO_ARROBA } from "@/lib/arroba";
import { urlAvatar } from "@/lib/avatares";
import { buscarPessoas, MAXIMO_DE_PESSOAS } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Pessoas" };

export default async function PaginaPessoas({ searchParams }: PageProps<"/pessoas">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const trecho =
    typeof params.busca === "string" ? limparArroba(params.busca).slice(0, TAMANHO_MAXIMO_DO_ARROBA) : "";

  return (
    <div className="px-5 pt-10">
      <h1 className="font-display text-5xl">Pessoas</h1>

      <Form action="/pessoas" className="mt-8 flex max-w-2xl gap-3">
        <input
          type="search"
          name="busca"
          aria-label="@ da pessoa"
          placeholder="@ da pessoa"
          defaultValue={trecho && `@${trecho}`}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={TAMANHO_MAXIMO_DO_ARROBA + 1}
          required
          className="campo"
        />
        <BotaoBuscar />
      </Form>

      {trecho && (
        <Suspense key={trecho} fallback={<p className="mt-10 text-lilas">Buscando @{trecho}…</p>}>
          <Resultados trecho={trecho} meuArroba={usuario.username} />
        </Suspense>
      )}
    </div>
  );
}

async function Resultados({ trecho, meuArroba }: { trecho: string; meuArroba: string }) {
  const pessoas = await buscarPessoas(trecho);
  if (pessoas.length === 0) return <p className="mt-10 text-lg">Ninguém com @{trecho} por aqui.</p>;

  return (
    <>
      <ul className="mt-10 max-w-2xl divide-y-2 divide-roxo-medio">
        {pessoas.map(({ arroba, nome, avatar }) => (
          <li key={arroba} className="flex items-center gap-4 py-3">
            <Image
              src={urlAvatar(avatar)}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="font-semibold">{nome}</p>
              <p className="text-lilas">@{arroba}</p>
            </div>
            {arroba === meuArroba && <span className="ml-auto text-sm font-semibold text-verde">Você</span>}
          </li>
        ))}
      </ul>
      {pessoas.length === MAXIMO_DE_PESSOAS && (
        <p className="mt-6 text-lilas">
          Aparecem até {MAXIMO_DE_PESSOAS} pessoas. Se não achou quem procura, digite mais do @.
        </p>
      )}
    </>
  );
}
