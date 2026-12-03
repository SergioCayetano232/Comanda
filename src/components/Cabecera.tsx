"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { FOTO_CABECERA } from "@/data/fotos";
import { cambiarAscuas, useAscuas } from "@/lib/ascuas";
import { Ascuas } from "./Ascuas";

// Parallax suave: la foto se desplaza a un 30 % de la velocidad del scroll.
// Solo mueve transform, solo mientras la cabecera está en pantalla y nunca
// con «reducir movimiento».
const FACTOR = 0.3;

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
      className="relative isolate flex min-h-[26rem] items-end overflow-hidden sm:min-h-[32rem]"
    >
      {/* Más alta que la cabecera para que el desplazamiento no deje huecos */}
      <div
        ref={refFoto}
        className="absolute inset-x-0 -top-[10%] -z-10 h-[130%] will-change-transform"
      >
        {/* Foto de ambiente: alt vacío para que el lector de pantalla pase directo al título */}
        <Image
          src={FOTO_CABECERA}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        {/* Tinte sólido muy ligero: apaga las zonas claras del suelo en pantallas anchas */}
        <div className="absolute inset-0 bg-madera/30" />
        <Ascuas />
      </div>

      {/* Velo sólido bajo el texto: el título se lee igual sea cual sea la zona de la foto */}
      <div className="w-full border-t-[3px] border-double border-filete bg-madera/85">
        <div className="mx-auto max-w-2xl px-4 pt-5 pb-6">
          <h1 className="font-serif text-5xl font-medium">Taberna La Brasa</h1>
          <p className="mt-2 font-versalitas text-lg text-avena">
            Carta para recoger
          </p>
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
