import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="max-w-xl px-5 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl">Esta página não existe</h1>
      <p className="mt-4 text-suave">O endereço pode ter mudado, ou o item saiu da sua lista.</p>
      <Link href="/" className="botao botao-rosa mt-8">
        Voltar ao início
      </Link>
    </main>
  );
}
