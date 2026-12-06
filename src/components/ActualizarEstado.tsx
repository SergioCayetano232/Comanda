"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const CADA_MS = 3000;
const INTENTOS = 20;

// Vuelve a pedir la página al servidor para leer el estado del pedido. Con
// «automatico», lo hace sola cada 3 segundos durante un minuto, mientras Stripe
// avisa del pago; después queda el botón.
export function ActualizarEstado({ automatico = false }: { automatico?: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!automatico) return;
    let intentos = 0;
    const id = setInterval(() => {
      intentos++;
      router.refresh();
      if (intentos >= INTENTOS) clearInterval(id);
    }, CADA_MS);
    return () => clearInterval(id);
  }, [automatico, router]);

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
