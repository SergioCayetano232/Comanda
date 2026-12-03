import { Carta } from "@/components/Carta";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16">
      <header className="pt-8 pb-4">
        <h1 className="font-serif text-4xl">Taberna La Brasa</h1>
        <p className="mt-1 text-gris">Carta · Pedidos para recoger</p>
      </header>
      <Carta />
    </main>
  );
}
