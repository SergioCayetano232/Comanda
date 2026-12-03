"use client";

import Link from "next/link";
import { useRef } from "react";
import { quitar, useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/precio";
import { ControlCantidad } from "./ControlCantidad";

const enlace =
  "underline decoration-filete underline-offset-4 hover:text-ambar hover:decoration-ambar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema";

export function Pedido() {
  const { cargado, lineas, unidades, total } = useCarrito();
  const refTitulo = useRef<HTMLHeadingElement>(null);

  // Al quitar una línea su botón desaparece; el foco vuelve al título.
  function enfocarTitulo() {
    refTitulo.current?.focus();
  }

  return (
    <>
      <Link
        href="/"
        className={`inline-flex min-h-11 items-center text-avena ${enlace}`}
      >
        {/* Flecha dibujada y separada del texto, que es lo que se lee */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="mr-2 size-4 shrink-0"
        >
          <path
            d="M13 8H3m4-4L3 8l4 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        Volver a la carta
      </Link>
      <h1
        ref={refTitulo}
        tabIndex={-1}
        className="mt-4 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium focus:outline-none"
      >
        Tu pedido
      </h1>

      {!cargado ? null : lineas.length === 0 ? (
        <div className="mt-6">
          <p className="text-avena">Todavía no has añadido nada.</p>
          <Link
            href="/"
            className={`mt-4 inline-block font-semibold ${enlace}`}
          >
            Ver la carta
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-filete border-b border-filete">
            {lineas.map((linea) => (
              <li key={linea.id} className="py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-serif text-xl font-medium leading-snug">
                    {linea.nombre}
                  </h2>
                  <span className="shrink-0 text-lg font-bold">
                    {formatearPrecio(linea.precio * linea.cantidad)}
                  </span>
                </div>
                <p className="text-sm text-avena">
                  {formatearPrecio(linea.precio)} / ud.
                </p>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <ControlCantidad
                    id={linea.id}
                    nombre={linea.nombre}
                    cantidad={linea.cantidad}
                    onQuitarUltima={enfocarTitulo}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      quitar(linea.id);
                      enfocarTitulo();
                    }}
                    aria-label={`Eliminar ${linea.nombre} del pedido`}
                    className={`min-h-11 px-1 text-sm text-avena ${enlace}`}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div role="status" className="mt-6 flex items-baseline justify-between">
            <span className="text-lg">
              Total de {unidades} {unidades === 1 ? "producto" : "productos"}
            </span>
            <span className="font-serif text-3xl font-medium text-ambar">
              {formatearPrecio(total)}
            </span>
          </div>
          <p className="mt-1 text-sm text-avena">IVA incluido.</p>

          {/* El pago se conectará en una fase posterior. */}
          <button
            type="button"
            className="mt-8 h-14 w-full rounded-full bg-ambar text-lg font-bold text-madera hover:bg-crema active:bg-avena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
          >
            Pagar
          </button>
        </>
      )}
    </>
  );
}
