"use client";

import { useEffect, useRef } from "react";
import { anadir, useCarrito } from "@/lib/carrito";
import { volarAlPedido } from "@/lib/vuelo";
import { ControlCantidad } from "@/components/pedido/ControlCantidad";

type Props = {
  id: string;
  nombre: string;
  // Se añade al nombre accesible para distinguir el mismo plato en dos sitios
  contexto?: string;
};

export function AccionPlato({ id, nombre, contexto }: Props) {
  const sufijo = contexto ? `, ${contexto}` : "";
  const cantidad = useCarrito().cantidadDe(id);
  const enCarrito = cantidad > 0;

  const refAnadir = useRef<HTMLButtonElement>(null);
  const refMas = useRef<HTMLButtonElement>(null);
  // Al pasar de «Añadir» al control de cantidad (o al revés) el botón pulsado
  // desaparece; se mueve el foco al nuevo para no perderlo al usar el teclado.
  const moverFoco = useRef(false);

  useEffect(() => {
    if (!moverFoco.current) return;
    moverFoco.current = false;
    (enCarrito ? refMas : refAnadir).current?.focus();
  }, [enCarrito]);

  if (enCarrito) {
    return (
      <ControlCantidad
        id={id}
        nombre={nombre}
        cantidad={cantidad}
        contexto={contexto}
        refMas={refMas}
        onQuitarUltima={() => {
          moverFoco.current = true;
        }}
      />
    );
  }

  return (
    <button
      ref={refAnadir}
      type="button"
      onClick={(e) => {
        moverFoco.current = true;
        anadir(id);
        // La foto sale del bloque del plato que contiene el botón
        volarAlPedido(e.currentTarget.closest("[data-plato]"));
      }}
      aria-label={`Añadir ${nombre} al pedido${sufijo}`}
      className="h-11 rounded-full border border-ambar px-5 font-bold text-ambar hover:bg-ambar hover:text-madera active:bg-ambar/80 active:text-madera focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
    >
      Añadir
    </button>
  );
}
