"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { useRef, type ReactNode } from "react";

// Desplazamiento máximo de la foto respecto a su capa, que es un 24 % más alta
// que la franja para que el movimiento nunca deje ver el borde.
const RECORRIDO = 8;

// Franja con foto al empezar una categoría, con el título encima. En el móvil
// llega de borde a borde; en pantallas anchas ocupa la columna de la carta.
export function Franja({
  foto,
  children,
}: {
  foto: StaticImageData;
  children: ReactNode;
}) {
  const refFranja = useRef<HTMLDivElement>(null);
  const refCapa = useRef<HTMLDivElement>(null);
  const reducido = useReducedMotion();

  // Parallax suave: de 0 (la franja entra por abajo) a 1 (sale por arriba).
  // Se escribe el transform a mano para no tocar el HTML del servidor.
  const { scrollYProgress } = useScroll({
    target: refFranja,
    offset: ["start end", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const capa = refCapa.current;
    if (!capa) return;
    const y = reducido ? 0 : (p - 0.5) * 2 * RECORRIDO;
    capa.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
  });

  return (
    <div
      ref={refFranja}
      // overflow-clip y no hidden: con hidden, buscar en la página o
      // scrollIntoView desplazan la franja por dentro y asoma la foto sin oscurecer.
      className="relative isolate -mx-4 flex aspect-[12/5] items-end overflow-clip border-b-[3px] border-double border-filete sm:mx-0 sm:aspect-[3/1] sm:rounded-t-sm"
    >
      <div ref={refCapa} className="absolute inset-x-0 -inset-y-[12%] -z-10">
        {/* Foto de ambiente: alt vacío, el título ya dice qué hay */}
        <Image
          src={foto}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 1280px) 750px, (min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>
      {/* Oscurece la parte de abajo para que el título se lea sobre cualquier foto */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-madera via-madera/45 to-madera/5"
      />
      <div className="w-full px-4 pb-3 sm:px-6 sm:pb-4">{children}</div>
    </div>
  );
}
