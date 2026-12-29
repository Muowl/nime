import Link from "next/link";
import { Capa } from "@/components/capa";
import { FaixaEpisodio } from "@/components/faixa-episodio";
import { Trilha } from "@/components/trilha";
import { situacao, textoProgresso, vocabulario } from "@/lib/exemplar";
import { listar } from "@/lib/lista";
import { exigirUsuario } from "@/lib/sessao";

export default async function PaginaInicio() {
  const usuario = await exigirUsuario();
  const itens = await listar(usuario.id);
  const andamento = itens.filter((i) => situacao(i) === "andamento");
  const fila = itens.filter((i) => situacao(i) === "fila");
  const [destaque] = andamento.length ? andamento : fila;

  if (!destaque) {
    return itens.length === 0 ? (
      <FaixaVazia titulo="Sua lista começa aqui" texto="Adicione o que você está vendo ou lendo e marque onde parou." />
    ) : (
      <FaixaVazia titulo="Você está em dia" texto="Tudo na sua lista foi concluído. Escolha o próximo." />
    );
  }

  const outros = andamento.slice(1, 6);
  const naFila = fila.filter((i) => i.id !== destaque.id).slice(0, 5);

  return (
    <>
      <FaixaEpisodio key={destaque.id} item={destaque} />
      <div className="mx-auto mt-12 grid max-w-6xl gap-12 px-5 lg:mt-14 lg:grid-cols-[1.6fr_1fr]">
        {outros.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold">Também em andamento</h2>
            <ul className="mt-3 divide-y-2 divide-roxo-medio">
              {outros.map((item) => (
                <li key={item.id}>
                  <Link href={`/lista/${item.id}`} className="group flex items-center gap-4 py-4">
                    <Capa nome={item.nome} imagem={item.imagem} sizes="56px" className="w-14" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold group-hover:underline">{item.nome}</span>
                      <span className="text-lilas">{textoProgresso(item)}</span>
                      <Trilha assistido={item.assistido} total={item.total} className="mt-2 max-w-sm text-verde" />
                    </span>
                    <span className="text-right">
                      <span className="block text-sm text-lilas">{vocabulario(item.tipo).unidade}</span>
                      <span className="block font-display text-2xl">{item.assistido + 1}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {naFila.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold">Na fila</h2>
            <ul className="mt-6 flex flex-wrap gap-4">
              {naFila.map((item) => (
                <li key={item.id} className="w-28">
                  <Link href={`/lista/${item.id}`} className="group block">
                    <Capa nome={item.nome} imagem={item.imagem} sizes="112px" className="w-full" />
                    <span className="mt-2 line-clamp-2 text-sm font-semibold group-hover:underline">{item.nome}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

function FaixaVazia({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <section className="faixa">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h1 className="max-w-[14ch] font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.05]">{titulo}</h1>
        <p className="mt-5 max-w-md text-lg font-medium">{texto}</p>
        <Link href="/adicionar" className="botao mt-8 bg-roxo text-verde hover:bg-claro hover:text-roxo">
          Adicionar um título
        </Link>
      </div>
    </section>
  );
}
