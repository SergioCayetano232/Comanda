"use client";

import { useEffect, useRef } from "react";
import { anadir, useCarrito } from "@/lib/carrito";
import { ControlCantidad } from "./ControlCantidad";

type Props = { id: string; nombre: string };

export function AccionPlato({ id, nombre }: Props) {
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
      onClick={() => {
        moverFoco.current = true;
        anadir(id);
      }}
      aria-label={`Añadir ${nombre} al pedido`}
      className="h-10 rounded-full border border-ambar px-5 font-bold text-ambar hover:bg-ambar hover:text-madera active:bg-ambar/80 active:text-madera focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
    >
      Añadir
    </button>
  );
}
