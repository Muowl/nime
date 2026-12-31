import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { BotaoBuscar } from "@/components/botao-buscar";
import { CampoBusca } from "@/components/campo-busca";
import { limparArroba, TAMANHO_MAXIMO_DO_ARROBA } from "@/lib/arroba";
import { buscarPessoas, listarConexoes, MAXIMO_DE_PESSOAS, type Relacao } from "@/lib/pessoas";
import { exigirUsuario } from "@/lib/sessao";
import { ListaPessoas } from "./lista-pessoas";

export const metadata: Metadata = { title: "Pessoas" };

export default async function PaginaPessoas({ searchParams }: PageProps<"/pessoas">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const trecho =
    typeof params.busca === "string" ? limparArroba(params.busca).slice(0, TAMANHO_MAXIMO_DO_ARROBA) : "";

  return (
    <div className="px-5 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <h1 className="font-display text-5xl">Pessoas</h1>

      <Form action="/pessoas" className="mt-8 flex max-w-2xl gap-3">
        <CampoBusca
          // Sem a key, "Voltar aos seus amigos" deixaria o texto da busca no campo.
          key={trecho}
          name="busca"
          ariaLabel="@ da pessoa"
          placeholder="@ da pessoa"
          defaultValue={trecho && `@${trecho}`}
          tipoRemoto="pessoas"
          enviarAoEscolher
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={TAMANHO_MAXIMO_DO_ARROBA + 1}
          required
          className="flex-1"
        />
        <BotaoBuscar />
      </Form>

      {trecho ? (
        <Suspense key={trecho} fallback={<p className="mt-10 text-lilas">Buscando @{trecho}…</p>}>
          <Resultados euId={usuario.id} trecho={trecho} />
        </Suspense>
      ) : (
        <Conexoes euId={usuario.id} />
      )}
    </div>
  );
}

async function Resultados({ euId, trecho }: { euId: number; trecho: string }) {
  const pessoas = await buscarPessoas(euId, trecho);
  return (
    <div className="mt-10">
      {pessoas.length === 0 ? (
        <p className="text-lg">Ninguém com @{trecho} por aqui.</p>
      ) : (
        <ListaPessoas pessoas={pessoas} />
      )}
      {pessoas.length === MAXIMO_DE_PESSOAS && (
        <p className="mt-6 text-lilas">
          Aparecem até {MAXIMO_DE_PESSOAS} pessoas. Se não achou quem procura, digite mais do @.
        </p>
      )}
      <Link
        href="/pessoas"
        className="mt-6 inline-flex min-h-11 items-center font-semibold text-verde underline underline-offset-4 hover:text-claro"
      >
        Voltar aos seus amigos
      </Link>
    </div>
  );
}

async function Conexoes({ euId }: { euId: number }) {
  const conexoes = await listarConexoes(euId);
  const com = (relacao: Relacao) => conexoes.filter((p) => p.relacao === relacao);
  const [recebidos, amigos, enviados] = [com("recebida"), com("amigos"), com("enviada")];

  return (
    <>
      {recebidos.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 text-2xl font-bold">Pedidos recebidos</h2>
          <ListaPessoas pessoas={recebidos} />
        </section>
      )}
      <section className="mt-10">
        <h2 className="mb-1 text-2xl font-bold">Seus amigos</h2>
        {amigos.length > 0 ? (
          <ListaPessoas pessoas={amigos} />
        ) : (
          <p className="mt-2 max-w-prose text-lilas">
            Ninguém ainda. Busque alguém pelo @ e envie um pedido. Quando a pessoa aceitar, vocês veem a lista um do
            outro.
          </p>
        )}
      </section>
      {enviados.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 text-2xl font-bold">Pedidos enviados</h2>
          <ListaPessoas pessoas={enviados} />
        </section>
      )}
    </>
  );
}
