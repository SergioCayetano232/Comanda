import type { Metadata } from "next";
import { Pedido } from "@/components/pedido/Pedido";
import { Pie } from "@/components/comun/Pie";
import { ProveedorCarta } from "@/lib/carta-cliente";
import { obtenerCarta } from "@/lib/carta-servidor";

export const metadata: Metadata = {
  title: "Tu pedido en Taberna La Brasa",
};

export default async function CarritoPage() {
  // Nombres y precios del pedido salen de la carta actual, no de lo guardado.
  const carta = await obtenerCarta();

  return (
    <ProveedorCarta platos={carta.platos}>
      <main
        id="contenido"
        className="mx-auto w-full max-w-2xl px-4 pt-8 pb-16"
      >
        <Pedido />
      </main>
      <Pie />
    </ProveedorCarta>
  );
}
