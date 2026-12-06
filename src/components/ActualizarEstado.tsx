"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Vuelve a pedir la página al servidor para leer el estado del pedido.
// Con «cadaMs», lo hace sola cada cierto tiempo (como mucho «veces» veces) y
// se para mientras la pestaña no está visible. Siempre queda el botón.
export function ActualizarEstado({
  cadaMs,
  veces = Infinity,
}: {
  cadaMs?: number;
  veces?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!cadaMs) return;
    let hechas = 0;
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      hechas++;
      router.refresh();
      if (hechas >= veces) clearInterval(id);
    }, cadaMs);
    return () => clearInterval(id);
  }, [cadaMs, veces, router]);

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
