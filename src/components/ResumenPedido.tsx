"use client";

import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/precio";

// Barra fija abajo con las unidades y el total, en pantallas estrechas (en las
// anchas está el panel de la derecha). La región role="status" existe
// siempre para que el lector de pantalla anuncie cada cambio del total.
export function ResumenPedido() {
  const { unidades, total } = useCarrito();

  return (
    <div
      role="status"
      className={
        unidades > 0
          ? "fixed inset-x-0 bottom-0 z-20 bg-ambar pb-[env(safe-area-inset-bottom)] lg:hidden"
          : "sr-only lg:hidden"
      }
    >
      {unidades > 0 && (
        <Link
          href="/carrito"
          className="mx-auto flex max-w-2xl items-baseline justify-between gap-4 px-4 py-4 font-medium text-madera focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-madera"
        >
          <span>
            Ver pedido de {unidades}{" "}
            {unidades === 1 ? "producto" : "productos"}
          </span>
          <span className="text-lg font-bold">
            {formatearPrecio(total)}
          </span>
        </Link>
      )}
    </div>
  );
}
