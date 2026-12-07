"use client";

import { useState } from "react";

// Si no se puede leer el pedido (base de datos caída). El pago no depende de
// esta página: el webhook lo registra igual.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const [reintentando, setReintentando] = useState(false);

  return (
    <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-12 pb-16">
      <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
      <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
        No podemos consultar tu pedido ahora mismo
      </h1>
      <p className="mt-6">Prueba otra vez en un momento.</p>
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
        className="mt-8 h-12 rounded-full bg-ambar px-8 font-bold text-madera hover:bg-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-ambar"
      >
        {reintentando ? "Reintentando…" : "Reintentar"}
      </button>
    </main>
  );
}
