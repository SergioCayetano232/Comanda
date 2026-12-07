"use client";

import Link from "next/link";
import { useRef } from "react";
import { quitar, useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/precio";
import { useSalto } from "@/lib/vuelo";
import { ControlCantidad } from "./ControlCantidad";
import { Ornamento } from "./Ornamento";

const CONTEXTO = "en tu pedido";

// Pedido fijo a la derecha de la carta, solo en pantallas anchas (en las
// estrechas está la barra de abajo). Usa el mismo carrito: aquí no se paga,
// se va a /carrito a revisarlo.
export function PanelPedido() {
  const { cargado, lineas, unidades, total } = useCarrito();
  const refTitulo = useRef<HTMLHeadingElement>(null);
  const refContador = useSalto<HTMLSpanElement>(unidades, cargado);

  // Al quitar la última unidad de una línea su botón desaparece: el foco va al título.
  const enfocarTitulo = () => refTitulo.current?.focus();

  return (
    <aside aria-labelledby="titulo-panel" className="hidden lg:block">
      <div className="sticky top-6 mt-10 flex max-h-[calc(100svh-3rem)] flex-col rounded-sm border border-filete bg-tabla/80 shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/0.6)]">
        <div className="px-6 pt-6">
          <h2
            id="titulo-panel"
            ref={refTitulo}
            tabIndex={-1}
            data-destino-pedido="titulo"
            className="border-b-[3px] border-double border-filete pb-2 font-versalitas text-3xl font-medium text-ambar focus:outline-none"
          >
            Tu pedido
          </h2>
        </div>

        {/* Siempre presente para que el lector de pantalla anuncie cada cambio,
            también el primero. En pantallas estrechas lo hace la barra de abajo. */}
        <p role="status" className="sr-only">
          {unidades > 0
            ? `Tu pedido: ${unidades} ${unidades === 1 ? "producto" : "productos"}, ${formatearPrecio(total)}`
            : ""}
        </p>

        {!cargado ? null : lineas.length === 0 ? (
          <div className="px-6 pt-6 pb-8 text-center">
            <p className="font-serif text-lg italic text-avena">
              Todavía no has elegido nada.
            </p>
            <p className="mt-2 text-avena">
              Pulsa «Añadir» en cualquier plato y aparecerá aquí.
            </p>
            <Ornamento className="mt-6" />
          </div>
        ) : (
          <>
            {/* Si el pedido es largo, solo se desplaza la lista; el total y el botón quedan a la vista */}
            <ul className="min-h-0 flex-1 divide-y divide-filete overflow-y-auto overscroll-contain px-6">
              {lineas.map((linea) => (
                <li key={linea.id} className="py-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-lg font-medium leading-snug">
                      {linea.nombre}
                    </h3>
                    <span className="shrink-0 font-bold">
                      {formatearPrecio(linea.precio * linea.cantidad)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <ControlCantidad
                      id={linea.id}
                      nombre={linea.nombre}
                      cantidad={linea.cantidad}
                      contexto={CONTEXTO}
                      onQuitarUltima={enfocarTitulo}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        quitar(linea.id);
                        enfocarTitulo();
                      }}
                      aria-label={`Eliminar ${linea.nombre} del pedido`}
                      className="min-h-11 px-1 text-sm text-avena underline decoration-filete underline-offset-4 hover:text-ambar hover:decoration-ambar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t-[3px] border-double border-filete px-6 pt-4 pb-6">
              <p className="flex items-baseline justify-between gap-3">
                <span>
                  Total ·{" "}
                  <span
                    ref={refContador}
                    data-destino-pedido="contador"
                    className="inline-block font-bold text-crema"
                  >
                    {unidades}
                  </span>{" "}
                  {unidades === 1 ? "producto" : "productos"}
                </span>
                <span className="font-serif text-3xl font-medium text-ambar">
                  {formatearPrecio(total)}
                </span>
              </p>
              <Link
                href="/carrito"
                className="mt-4 flex h-14 items-center justify-center rounded-full bg-ambar text-lg font-bold text-madera hover:bg-crema active:bg-avena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
              >
                Revisar y pagar
              </Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
