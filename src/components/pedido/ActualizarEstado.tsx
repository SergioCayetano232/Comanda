"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Vuelve a pedir la página al servidor para leer el estado del pedido.
// Con «cadaMs», lo hace sola cada cierto tiempo; tras «veces» veces sigue cada
// «luegoCadaMs». No lo hace mientras la pestaña no está visible. Siempre queda
// el botón.
export function ActualizarEstado({
  cadaMs,
  veces = Infinity,
  luegoCadaMs,
}: {
  cadaMs?: number;
  veces?: number;
  luegoCadaMs?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!cadaMs) return;
    let hechas = 0;
    let espera: ReturnType<typeof setTimeout>;
    const siguiente = () => {
      const ms = hechas < veces ? cadaMs : luegoCadaMs;
      if (!ms) return;
      espera = setTimeout(() => {
        if (document.visibilityState === "visible") {
          hechas++;
          router.refresh();
        }
        siguiente();
      }, ms);
    };
    siguiente();
    return () => clearTimeout(espera);
  }, [cadaMs, veces, luegoCadaMs, router]);

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="mt-6 h-11 rounded-full border border-avena/70 px-5 font-bold text-crema hover:border-crema active:bg-tabla focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
    >
      Actualizar
    </button>
  );
}
