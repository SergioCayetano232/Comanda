"use client";

import { useState } from "react";

// Si no se pueden leer los pedidos (base de datos caída o sin respuesta).
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const [reintentando, setReintentando] = useState(false);

  return (
    <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-16 pb-16">
      <p className="font-versalitas text-xl text-ambar">Cocina</p>
      <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
        No podemos cargar los pedidos
      </h1>
      <p className="mt-6">Comprueba la conexión y vuelve a intentarlo.</p>
      <button
        type="button"
        // aria-disabled y no disabled: el botón conserva el foco del teclado
        aria-disabled={reintentando}
        onClick={() => {
          if (reintentando) return;
          setReintentando(true);
          retry();
          setTimeout(() => setReintentando(false), 1500);
        }}
        className="mt-8 h-14 rounded-full bg-ambar px-8 text-lg font-bold text-madera hover:bg-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-ambar"
      >
        {reintentando ? "Reintentando…" : "Reintentar"}
      </button>
    </main>
  );
}
