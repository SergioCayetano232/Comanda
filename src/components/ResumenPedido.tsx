"use client";

import { useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/precio";

// Barra fija abajo con las unidades y el total. La región role="status" existe
// siempre para que el lector de pantalla anuncie cada cambio del total.
export function ResumenPedido() {
  const { unidades, total } = useCarrito();

  return (
    <div
      role="status"
      className={
        unidades > 0
          ? "fixed inset-x-0 bottom-0 z-20 border-t border-carbon bg-carbon text-papel"
          : "sr-only"
      }
    >
      {unidades > 0 && (
        <div className="mx-auto flex max-w-2xl items-baseline justify-between px-4 py-4">
          <span>
            Tu pedido: {unidades} {unidades === 1 ? "producto" : "productos"}
          </span>
          <span className="text-lg font-semibold">
            {formatearPrecio(total)}
          </span>
        </div>
      )}
    </div>
  );
}
