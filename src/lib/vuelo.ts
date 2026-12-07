"use client";

import { animate } from "motion/mini";
import { useEffect, useRef } from "react";

// Al pulsar «Añadir», una copia de la foto del plato vuela hasta el pedido y,
// al llegar, el contador da un salto. Solo es decoración: el carrito ya se ha
// actualizado antes de que empiece. Solo se anima transform y opacity, y nada
// con «reducir movimiento».

const REDUCIR = "(prefers-reduced-motion: reduce)";
const DURACION = 0.65;

// El contador espera a que aterrice la última foto antes de saltar.
let vueloEnCurso: Promise<unknown> = Promise.resolve();

function visible(el: Element | null): el is HTMLElement {
  return !!el && el.getClientRects().length > 0;
}

// Destino: el contador si se ve (panel de la derecha o barra de abajo); si no,
// el título del panel; y en el móvil, antes del primer plato, el borde de abajo,
// que es donde aparece la barra.
function puntoDeDestino() {
  const destinos = [
    ...document.querySelectorAll('[data-destino-pedido="contador"]'),
    ...document.querySelectorAll('[data-destino-pedido="titulo"]'),
  ];
  const el = destinos.find(visible);
  if (el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight - 28 };
}

export function volarAlPedido(desde: Element | null) {
  if (window.matchMedia(REDUCIR).matches) return;
  const foto = desde?.querySelector("img");
  if (!foto || !visible(foto)) return;

  const o = foto.getBoundingClientRect();
  const d = puntoDeDestino();
  const dx = d.x - (o.left + o.width / 2);
  const dy = d.y - (o.top + o.height / 2);
  const escala = 36 / o.width;

  // Dos capas para que el recorrido sea un arco: la de fuera va en horizontal
  // a ritmo constante y la de dentro cae acelerando.
  const capa = document.createElement("div");
  capa.setAttribute("aria-hidden", "true");
  Object.assign(capa.style, {
    position: "fixed",
    left: `${o.left}px`,
    top: `${o.top}px`,
    width: `${o.width}px`,
    height: `${o.height}px`,
    zIndex: "50",
    pointerEvents: "none",
  });
  const copia = document.createElement("img");
  copia.src = foto.currentSrc || foto.src;
  copia.alt = "";
  Object.assign(copia.style, {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "2px",
    boxShadow: "0 0.75rem 2rem rgb(0 0 0 / 0.5)",
  });
  capa.append(copia);
  document.body.append(capa);

  const horizontal = animate(
    capa,
    { transform: ["translateX(0)", `translateX(${dx}px)`] },
    { duration: DURACION, ease: "linear" },
  );
  const vertical = animate(
    copia,
    {
      transform: [
        "translateY(0) scale(1)",
        `translateY(${Math.min(dy, 0) - 40}px) scale(${(1 + escala) / 2})`,
        `translateY(${dy}px) scale(${escala})`,
      ],
      opacity: [1, 1, 0.6],
    },
    { duration: DURACION, ease: ["easeOut", "easeIn"], times: [0, 0.35, 1] },
  );

  const fin = Promise.all([horizontal, vertical]).finally(() => capa.remove());
  vueloEnCurso = fin;
}

// Hace saltar un elemento cuando el número sube (no al bajar ni al cargar el
// carrito guardado). Devuelve la ref para el elemento, que debe ser inline-block.
export function useSalto<T extends HTMLElement>(valor: number, listo: boolean) {
  const ref = useRef<T>(null);
  const previo = useRef<number | null>(null);

  useEffect(() => {
    if (!listo) return;
    const antes = previo.current;
    previo.current = valor;
    if (antes === null || valor <= antes) return;
    if (window.matchMedia(REDUCIR).matches) return;

    let cancelado = false;
    vueloEnCurso.then(() => {
      if (cancelado || !ref.current) return;
      animate(
        ref.current,
        {
          transform: [
            "translateY(0) scale(1)",
            "translateY(-0.4em) scale(1.3)",
            "translateY(0) scale(1)",
          ],
        },
        { duration: 0.45, ease: "easeOut" },
      );
    });
    return () => {
      cancelado = true;
    };
  }, [valor, listo]);

  return ref;
}
