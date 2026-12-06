"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Plato } from "@/data/carta";
import { FOTOS_PLATOS } from "@/data/fotos";
import { formatearPrecio } from "@/lib/precio";
import { AccionPlato } from "./AccionPlato";

const flecha =
  "flex size-11 items-center justify-center rounded-full border border-avena/70 text-crema hover:border-crema active:bg-tabla focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:opacity-40 aria-disabled:hover:border-avena/70";

// Carrusel con scroll-snap: se desliza con el dedo, con las flechas o, con el
// foco en la pista, con las teclas de dirección. Nunca avanza solo.
export function CarruselBrasa({ platos }: { platos: Plato[] }) {
  // Solo los platos de la brasa que tienen foto
  const platosBrasa = platos.filter(
    (p) => p.categoria === "brasa" && FOTOS_PLATOS[p.id],
  );
  const refPista = useRef<HTMLDivElement>(null);
  const [enInicio, setEnInicio] = useState(true);
  const [enFinal, setEnFinal] = useState(false);

  function actualizarExtremos() {
    const pista = refPista.current;
    if (!pista) return;
    setEnInicio(pista.scrollLeft <= 1);
    setEnFinal(pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 1);
  }

  function mover(sentido: 1 | -1) {
    const pista = refPista.current;
    const item = pista?.querySelector("li");
    if (!pista || !item) return;
    const reducido = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    pista.scrollBy({
      left: sentido * (item.offsetWidth + 16),
      behavior: reducido ? "auto" : "smooth",
    });
  }

  return (
    <section aria-labelledby="titulo-brasa" className="mt-10">
      <div className="flex items-end justify-between gap-4 border-b-[3px] border-double border-filete pb-2">
        <h2
          id="titulo-brasa"
          className="font-versalitas text-3xl font-medium text-ambar"
        >
          Lo de la brasa
        </h2>
        <div className="flex gap-2">
          {/* aria-disabled en vez de disabled: el botón no pierde el foco al llegar al extremo */}
          <button
            type="button"
            aria-label="Platos anteriores"
            aria-disabled={enInicio}
            onClick={() => !enInicio && mover(-1)}
            className={flecha}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="M10 3 5 8l5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Platos siguientes"
            aria-disabled={enFinal}
            onClick={() => !enFinal && mover(1)}
            className={flecha}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="m6 3 5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Con el foco en la pista, las flechas del teclado la desplazan */}
      <div
        ref={refPista}
        onScroll={actualizarExtremos}
        role="region"
        tabIndex={0}
        aria-label="Platos de la brasa, desliza para ver más"
        className="-mx-4 mt-5 snap-x snap-mandatory overflow-x-auto scroll-px-4 px-4 pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        <ul className="flex gap-4">
        {platosBrasa.map((plato) => {
          const foto = FOTOS_PLATOS[plato.id];
          return (
            <li
              key={plato.id}
              className="w-[78%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)]"
            >
              <div className="relative aspect-square overflow-hidden rounded-sm border border-filete">
                <Image
                  src={foto.src}
                  alt={foto.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 640px) 330px, 78vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-xl font-medium leading-snug">
                  {plato.nombre}
                </h3>
                <span className="shrink-0 text-lg font-bold">
                  {formatearPrecio(plato.precio)}
                </span>
              </div>
              <div className="mt-3">
                <AccionPlato
                    id={plato.id}
                    nombre={plato.nombre}
                    contexto="en Lo de la brasa"
                  />
              </div>
            </li>
          );
        })}
        </ul>
      </div>
    </section>
  );
}
