import { Cabecera } from "@/components/Cabecera";
import { CarruselBrasa } from "@/components/CarruselBrasa";
import { Carta } from "@/components/Carta";
import { ResumenPedido } from "@/components/ResumenPedido";
import { ProveedorCarta } from "@/lib/carta-cliente";
import { obtenerCarta } from "@/lib/carta-servidor";

export default async function Home() {
  const carta = await obtenerCarta();

  return (
    <ProveedorCarta platos={carta.platos}>
      <Cabecera />
      <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pb-28">
        <CarruselBrasa platos={carta.platos} />
        <Carta carta={carta} />
        <ResumenPedido />
      </main>
    </ProveedorCarta>
  );
}
