import { Carta } from "@/components/Carta";
import { ResumenPedido } from "@/components/ResumenPedido";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-28">
      <header className="border-b-[3px] border-double border-filete pt-10 pb-6">
        <h1 className="font-serif text-5xl font-medium">Taberna La Brasa</h1>
        <p className="mt-2 font-versalitas text-lg text-avena">
          Carta para recoger
        </p>
      </header>
      <Carta />
      <ResumenPedido />
    </main>
  );
}
