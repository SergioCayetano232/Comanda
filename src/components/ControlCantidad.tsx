"use client";

import type { Ref } from "react";
import { CANTIDAD_MAXIMA, cambiarCantidad } from "@/lib/carrito";

type Props = {
  id: string;
  nombre: string;
  cantidad: number;
  contexto?: string;
  refMas?: Ref<HTMLButtonElement>;
  onQuitarUltima?: () => void;
};

const boton =
  "flex size-11 items-center justify-center rounded-full border border-avena/70 text-xl leading-none hover:border-crema active:bg-tabla focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-avena/70";

export function ControlCantidad({
  id,
  nombre,
  cantidad,
  contexto,
  refMas,
  onQuitarUltima,
}: Props) {
  const sufijo = contexto ? `, ${contexto}` : "";
  const enMaximo = cantidad >= CANTIDAD_MAXIMA;

  function restar() {
    if (cantidad === 1) onQuitarUltima?.();
    cambiarCantidad(id, cantidad - 1);
  }

  return (
    <div
      role="group"
      aria-label={`Cantidad de ${nombre}${sufijo}`}
      className="flex items-center gap-3"
    >
      <button
        type="button"
        onClick={restar}
        aria-label={
          cantidad === 1
            ? `Quitar ${nombre} del pedido${sufijo}`
            : `Quitar una unidad: ${nombre}${sufijo}`
        }
        className={boton}
      >
        <span aria-hidden="true">−</span>
      </button>
      <span className="min-w-6 text-center text-lg font-bold">
        {cantidad}
      </span>
      <button
        ref={refMas}
        type="button"
        onClick={() => !enMaximo && cambiarCantidad(id, cantidad + 1)}
        // aria-disabled y no disabled: al llegar al máximo no se pierde el foco
        aria-disabled={enMaximo}
        aria-label={
          enMaximo
            ? `Añadir una unidad: ${nombre}${sufijo}. Ya tienes el máximo, ${CANTIDAD_MAXIMA}`
            : `Añadir una unidad: ${nombre}${sufijo}`
        }
        className={boton}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
