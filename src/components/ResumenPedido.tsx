"use client";

import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/precio";
import { useSalto } from "@/lib/vuelo";

// Barra fija abajo con las unidades y el total, en pantallas estrechas (en las
// anchas está el panel de la derecha).
export function ResumenPedido() {
  const { cargado, unidades, total } = useCarrito();
  const refContador = useSalto<HTMLSpanElement>(unidades, cargado);

  return (
    <>
      {/* Siempre presente para que el lector de pantalla anuncie cada cambio del
          total. Va aparte del enlace para no leerlo entero cada vez. */}
      <p role="status" className="sr-only lg:hidden">
        {unidades > 0
          ? `Tu pedido: ${unidades} ${unidades === 1 ? "producto" : "productos"}, ${formatearPrecio(total)}`
          : ""}
      </p>
      {unidades > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 bg-ambar pb-[env(safe-area-inset-bottom)] lg:hidden">
          <Link
            href="/carrito"
            data-destino-pedido="contador"
            className="mx-auto flex max-w-2xl items-baseline justify-between gap-4 px-4 py-4 font-medium text-madera focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-madera"
          >
            <span>
              Ver pedido de{" "}
              <span ref={refContador} className="inline-block font-bold">
                {unidades}
              </span>{" "}
              {unidades === 1 ? "producto" : "productos"}
            </span>
            <span className="text-lg font-bold">{formatearPrecio(total)}</span>
          </Link>
        </div>
      )}
    </>
  );
}
