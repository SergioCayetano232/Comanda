import { Cabecera } from "@/components/Cabecera";
import { CarruselBrasa } from "@/components/CarruselBrasa";
import { Carta } from "@/components/Carta";
import { PanelPedido } from "@/components/PanelPedido";
import { Pie } from "@/components/Pie";
import { ResumenPedido } from "@/components/ResumenPedido";
import { ProveedorCarta } from "@/lib/carta-cliente";
import { obtenerCarta } from "@/lib/carta-servidor";

export default async function Home() {
  const carta = await obtenerCarta();

  return (
    <ProveedorCarta platos={carta.platos}>
      <Cabecera />
      {/* Luz de la brasa que se derrama de la cabecera a la carta. Centrada en
          el borde entre las dos para que no se note el corte. */}
      <div aria-hidden="true" className="pointer-events-none relative">
        <div className="absolute inset-x-0 -top-80 h-160 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgb(242_137_59/0.10),transparent_75%)]" />
      </div>
      {/* En pantallas anchas, la carta a la izquierda y el pedido fijo a la derecha */}
      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <main id="contenido" className="min-w-0">
          <CarruselBrasa platos={carta.platos} />
          <Carta carta={carta} />
        </main>
        <PanelPedido />
      </div>
      {/* Hueco abajo para que la barra del pedido no tape el pie en pantallas estrechas */}
      <Pie className="pb-24 lg:pb-0" />
      <ResumenPedido />
    </ProveedorCarta>
  );
}
