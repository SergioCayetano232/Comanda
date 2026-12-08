import { Cabecera } from "@/components/portada/Cabecera";
import { Carta } from "@/components/carta/Carta";
import { PanelPedido } from "@/components/pedido/PanelPedido";
import { Pie } from "@/components/comun/Pie";
import { Recomendado } from "@/components/carta/Recomendado";
import { ResumenPedido } from "@/components/pedido/ResumenPedido";
import { ProveedorCarta } from "@/lib/carta-cliente";
import { obtenerCarta } from "@/lib/carta-servidor";

export default async function Home() {
  const carta = await obtenerCarta();

  return (
    <ProveedorCarta platos={carta.platos}>
      <Cabecera />
      {/* En pantallas anchas, la carta a la izquierda y el pedido fijo a la derecha */}
      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <main id="contenido" className="min-w-0">
          <Recomendado platos={carta.platos} />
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
