"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AniListIndisponivel, obterObra } from "../anilist";
import { violouUnicidade } from "../db";
import { CATEGORIAS, MAXIMO_DE_DESTAQUES, TIPOS, type Tipo } from "../exemplar";
import * as lista from "../lista";
import { exigirUsuario } from "../sessao";

export type ValoresExemplar = {
  nome: string;
  tipo: string;
  categorias: string[];
  total: string;
  assistido: string;
  nota: string;
  notas: string;
};

export type EstadoExemplar = { erro: string; valores: ValoresExemplar } | null;

class Invalido extends Error {}

const LIMITE = 100_000;

function lerValores(form: FormData): ValoresExemplar {
  const texto = (campo: string) => String(form.get(campo) ?? "").trim();
  return {
    nome: texto("nome"),
    tipo: texto("tipo"),
    categorias: form.getAll("categorias").map(String),
    total: texto("total"),
    assistido: texto("assistido"),
    nota: texto("nota"),
    notas: texto("notas"),
  };
}

function inteiro(valor: string, minimo: number, mensagem: string) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < minimo || n > LIMITE) throw new Invalido(mensagem);
  return n;
}

function validarAnotacoes(v: ValoresExemplar, total: number | null): lista.Anotacoes {
  const assistido = v.assistido === "" ? 0 : inteiro(v.assistido, 0, "O progresso precisa ser um número inteiro.");
  if (total !== null && assistido > total) {
    throw new Invalido(`O progresso não pode passar do total, que é ${total}.`);
  }
  const notaDoUser = v.nota === "" ? null : Number(v.nota.replace(",", "."));
  if (notaDoUser !== null && !(notaDoUser >= 0 && notaDoUser <= 10)) {
    throw new Invalido("A nota vai de 0 a 10.");
  }
  if (v.notas.length > 500) throw new Invalido("As anotações precisam ter até 500 caracteres.");
  return { assistido, notaDoUser, notas: v.notas };
}

function validarFicha(v: ValoresExemplar): lista.Ficha {
  if (!v.nome || v.nome.length > 200) throw new Invalido("Escreva o nome, com até 200 caracteres.");
  if (!TIPOS.includes(v.tipo as Tipo)) throw new Invalido("Escolha o tipo.");
  return {
    nome: v.nome,
    tipo: v.tipo as Tipo,
    categorias: CATEGORIAS.filter((c) => v.categorias.includes(c)),
    total: v.total === "" ? null : inteiro(v.total, 1, "O total precisa ser um número inteiro, a partir de 1."),
  };
}

/** Transforma erro de preenchimento em mensagem; qualquer outro erro segue adiante. */
async function comValidacao(valores: ValoresExemplar, salvar: () => Promise<number>): Promise<EstadoExemplar> {
  let id: number;
  try {
    id = await salvar();
  } catch (e) {
    if (e instanceof Invalido) return { erro: e.message, valores };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/lista/${id}`);
}

export async function adicionarManual(_: EstadoExemplar, form: FormData) {
  const usuario = await exigirUsuario();
  const valores = lerValores(form);
  return comValidacao(valores, async () => {
    const ficha = validarFicha(valores);
    return lista.inserir(usuario.id, { ...ficha, ...validarAnotacoes(valores, ficha.total) });
  });
}

/** Os dados da obra vêm da AniList aqui no servidor; do formulário só vem o que é da pessoa. */
export async function adicionarDaAniList(anilistId: number, _: EstadoExemplar, form: FormData) {
  const usuario = await exigirUsuario();
  const valores = lerValores(form);
  return comValidacao(valores, async () => {
    try {
      const obra = await obterObra(Number(anilistId));
      if (!obra) throw new Invalido("Esse título não existe mais na AniList.");
      return await lista.inserir(usuario.id, { ...obra, ...validarAnotacoes(valores, obra.total) });
    } catch (e) {
      if (e instanceof AniListIndisponivel) {
        throw new Invalido("A AniList não respondeu. Tente de novo em instantes.");
      }
      if (violouUnicidade(e, "exemplar.anilist_id")) throw new Invalido("Esse título já está na sua lista.");
      throw e;
    }
  });
}

export async function editar(id: number, _: EstadoExemplar, form: FormData) {
  const usuario = await exigirUsuario();
  const valores = lerValores(form);
  return comValidacao(valores, async () => {
    const ficha = validarFicha(valores);
    const achou = await lista.atualizar(usuario.id, Number(id), { ...ficha, ...validarAnotacoes(valores, ficha.total) });
    if (!achou) throw new Invalido("Esse item não está mais na sua lista.");
    return Number(id);
  });
}

export async function mudarProgresso(id: number, passo: 1 | -1) {
  const usuario = await exigirUsuario();
  await lista.somarProgresso(usuario.id, Number(id), passo === -1 ? -1 : 1);
  revalidatePath("/", "layout");
}

export async function salvarDestaques(ids: number[]) {
  const usuario = await exigirUsuario();
  const unicos = [...new Set(ids.map(Number))];
  // A tela já impede; isto barra quem chamar a ação por fora.
  if (unicos.length > MAXIMO_DE_DESTAQUES) throw new Error(`O perfil aceita até ${MAXIMO_DE_DESTAQUES} destaques.`);
  await lista.definirDestaques(usuario.id, unicos);
  revalidatePath("/", "layout");
  redirect("/perfil");
}

export async function remover(id: number) {
  const usuario = await exigirUsuario();
  await lista.remover(usuario.id, Number(id));
  revalidatePath("/", "layout");
  redirect("/lista");
}
