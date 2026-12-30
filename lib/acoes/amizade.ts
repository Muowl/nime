"use server";

import { revalidatePath } from "next/cache";
import * as pessoas from "../pessoas";
import { exigirUsuario } from "../sessao";

async function comUsuario(fazer: (euId: number) => Promise<void>) {
  const usuario = await exigirUsuario();
  await fazer(usuario.id);
  revalidatePath("/", "layout");
}

export async function pedir(outroId: number) {
  await comUsuario((eu) => pessoas.pedirAmizade(eu, Number(outroId)));
}

export async function aceitar(outroId: number) {
  await comUsuario((eu) => pessoas.aceitarPedido(eu, Number(outroId)));
}

export async function recusar(outroId: number) {
  await comUsuario((eu) => pessoas.recusarPedido(eu, Number(outroId)));
}

export async function cancelar(outroId: number) {
  await comUsuario((eu) => pessoas.cancelarPedido(eu, Number(outroId)));
}

export async function desfazer(outroId: number) {
  await comUsuario((eu) => pessoas.desfazerAmizade(eu, Number(outroId)));
}
