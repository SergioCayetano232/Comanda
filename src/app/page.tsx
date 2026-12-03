import { Cabecera } from "@/components/Cabecera";
import { CarruselBrasa } from "@/components/CarruselBrasa";
import { Carta } from "@/components/Carta";
import { ResumenPedido } from "@/components/ResumenPedido";

export default function Home() {
  return (
    <>
      <Cabecera />
      <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pb-28">
        <CarruselBrasa />
        <Carta />
        <ResumenPedido />
      </main>
    </>
  );
}
