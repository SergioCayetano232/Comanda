"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { FOTO_CABECERA } from "@/data/fotos";
import { Ascuas } from "./Ascuas";

// Parallax suave: la foto se desplaza a un 30 % de la velocidad del scroll.
// Solo mueve transform, solo mientras la cabecera está en pantalla y nunca
// con «reducir movimiento».
const FACTOR = 0.3;

export function Cabecera() {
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
      className="relative isolate flex min-h-[26rem] items-end overflow-hidden sm:min-h-[32rem]"
    >
      {/* Más alta que la cabecera para que el desplazamiento no deje huecos */}
      <div
        ref={refFoto}
        className="absolute inset-x-0 -top-[10%] -z-10 h-[130%] will-change-transform"
      >
        <Image
          src={FOTO_CABECERA.src}
          alt={FOTO_CABECERA.alt}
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
    </header>
  );
}
