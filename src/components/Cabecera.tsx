"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { FOTO_CABECERA, FOTO_CABECERA_VERTICAL } from "@/data/fotos";
import { cambiarAscuas, useAscuas } from "@/lib/ascuas";
import { Ascuas } from "./Ascuas";
import { Humo } from "./Humo";
import { TituloLetras } from "./TituloLetras";

// Parallax suave: la foto se desplaza a un 30 % de la velocidad del scroll.
// Solo mueve transform, solo mientras la cabecera está en pantalla y nunca
// con «reducir movimiento».
const FACTOR = 0.3;

// Dos recortes de la misma foto: apaisado (2:1) y vertical (3:4) para
// pantallas más altas que anchas, donde el apaisado se vería muy ampliado.
// «sizes» es el ancho al que se ve con object-cover en una capa del 130 % del
// alto de la cabecera: así el navegador elige el tamaño justo.
const { props: apaisada } = getImageProps({
  src: FOTO_CABECERA,
  alt: "",
  fill: true,
  placeholder: "blur",
  sizes: "(min-aspect-ratio: 2/1) 100vw, 260vh",
  loading: "eager",
  fetchPriority: "high",
});
const {
  props: { srcSet: srcSetVertical, sizes: sizesVertical },
} = getImageProps({
  src: FOTO_CABECERA_VERTICAL,
  alt: "",
  fill: true,
  // 3/4 del alto de la capa (130 % de la cabecera, que es el 85 % de la
  // pantalla en el móvil y el 100 % desde sm)
  sizes: "(min-width: 640px) 98vh, 83vh",
});

export function Cabecera() {
  const ascuas = useAscuas();
  const refCabecera = useRef<HTMLElement>(null);
  const refFoto = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cabecera = refCabecera.current;
    const foto = refFoto.current;
    if (!cabecera || !foto) return;

    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let pendiente = 0;

    const pintar = () => {
      pendiente = 0;
      const y = reducido.matches ? 0 : window.scrollY * FACTOR;
      foto.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    const alHacerScroll = () => {
      if (visible && !pendiente) pendiente = requestAnimationFrame(pintar);
    };

    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      // Pausa las ascuas cuando la cabecera no se ve
      cabecera.toggleAttribute("data-pausado", !visible);
    });
    observador.observe(cabecera);
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    reducido.addEventListener("change", pintar);

    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", alHacerScroll);
      reducido.removeEventListener("change", pintar);
      cancelAnimationFrame(pendiente);
    };
  }, []);

  return (
    <header
      ref={refCabecera}
      data-ascuas={ascuas ?? undefined}
      // En el móvil, algo menos que la pantalla para que se vea que la carta sigue debajo
      className="relative isolate flex min-h-[85svh] items-end overflow-hidden sm:min-h-svh"
    >
      {/* Más alta que la cabecera para que el desplazamiento no deje huecos */}
      <div
        ref={refFoto}
        className="absolute inset-x-0 -top-[10%] -z-10 h-[130%] will-change-transform"
      >
        {/* Foto de ambiente: alt vacío para que el lector de pantalla pase directo al título */}
        <picture>
          <source
            media="(max-aspect-ratio: 1/1)"
            srcSet={srcSetVertical}
            sizes={sizesVertical}
          />
          <img {...apaisada} alt="" className="object-cover" />
        </picture>
        {/* Tinte sólido muy ligero: apaga las zonas claras del suelo en pantallas anchas */}
        <div className="absolute inset-0 bg-madera/30" />
        <Humo />
        <Ascuas />
      </div>

      {/* Oscurece la parte de abajo para que el título se funda con la página */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-madera via-madera/70 to-transparent"
      />

      <div className="w-full">
        <div className="mx-auto max-w-6xl px-4 pb-10 sm:pb-16">
          <p className="aparecer font-versalitas text-lg text-ambar sm:text-xl">
            Carnes y pescados al carbón de encina
          </p>
          <TituloLetras
            texto="Taberna La Brasa"
            // Es el nombre: el traductor del navegador no lo toca
            translate="no"
            className="mt-2 font-serif text-6xl leading-[0.95] font-medium text-balance [text-shadow:0_2px_24px_rgb(28_19_13/0.8)] sm:text-8xl lg:text-9xl"
          />
          <div className="aparecer aparecer-tarde mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t-[3px] border-double border-filete pt-5">
            <p className="font-versalitas text-lg text-avena">Carta para recoger</p>
            <a
              href="#contenido"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ambar px-5 font-bold text-ambar hover:bg-ambar hover:text-madera active:bg-ambar/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
            >
              Ver la carta
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Al final del HTML para que se lea después del título; se ve arriba a la derecha */}
      <BotonAscuas pausadas={ascuas === "pausa"} />
    </header>
  );
}

// Pausa y reanuda las ascuas y chispas. La elección se guarda en el navegador.
function BotonAscuas({ pausadas }: { pausadas: boolean }) {
  return (
    <button
      type="button"
      onClick={() => cambiarAscuas(pausadas ? "activa" : "pausa")}
      aria-label={pausadas ? "Reanudar las ascuas" : "Pausar las ascuas"}
      className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full border border-filete bg-madera/70 text-crema hover:border-avena active:bg-madera focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
        {pausadas ? (
          <path d="M5 3.5v9l7-4.5Z" fill="currentColor" />
        ) : (
          <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2" />
        )}
      </svg>
    </button>
  );
}
