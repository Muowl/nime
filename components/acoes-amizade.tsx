import { aceitar, cancelar, pedir, recusar } from "@/lib/acoes/amizade";
import type { Pessoa } from "@/lib/pessoas";
import { BotaoAcao } from "./botao-acao";

/** O que dá para fazer com a pessoa agora. Desfazer a amizade fica só no perfil dela. */
export function AcoesAmizade({ pessoa: { id, nome, relacao } }: { pessoa: Pessoa }) {
  switch (relacao) {
    case "voce":
      return <span className="text-sm font-semibold text-verde">Você</span>;
    case "amigos":
      return <span className="text-sm font-semibold text-verde">Amigos</span>;
    case "nenhuma":
      return (
        <form action={pedir.bind(null, id)}>
          <BotaoAcao className="botao botao-rosa px-4" aria-label={`Adicionar ${nome}`}>
            Adicionar
          </BotaoAcao>
        </form>
      );
    case "enviada":
      return (
        <form action={cancelar.bind(null, id)}>
          <BotaoAcao className="botao botao-contorno px-4" aria-label={`Cancelar pedido para ${nome}`}>
            Cancelar pedido
          </BotaoAcao>
        </form>
      );
    case "recebida":
      return (
        <div className="flex gap-2">
          <form action={aceitar.bind(null, id)}>
            <BotaoAcao className="botao botao-rosa px-4" aria-label={`Aceitar ${nome}`}>
              Aceitar
            </BotaoAcao>
          </form>
          <form action={recusar.bind(null, id)}>
            <BotaoAcao className="botao botao-contorno px-4" aria-label={`Recusar ${nome}`}>
              Recusar
            </BotaoAcao>
          </form>
        </div>
      );
  }
}
