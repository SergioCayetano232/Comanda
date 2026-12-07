"use client";

import { useState } from "react";

// Se ve cuando la carta no se puede leer (base de datos caída o sin respuesta)
// y no queda ninguna copia en caché. El detalle del error está en el log del servidor.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const [reintentando, setReintentando] = useState(false);

  return (
    <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-16 pb-16">
      <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
      <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
        No podemos cargar la carta ahora mismo
      </h1>
      <p className="mt-6 text-avena">
        Tu pedido sigue guardado en este navegador. Prueba otra vez en un momento.
      </p>
      <button
        type="button"
        // aria-disabled y no disabled: el botón conserva el foco del teclado
        aria-disabled={reintentando}
        onClick={() => {
          if (reintentando) return;
          setReintentando(true);
          retry();
          // Si vuelve a fallar, este componente sigue en pantalla: se puede repetir.
          setTimeout(() => setReintentando(false), 1500);
        }}
        className="mt-8 h-12 rounded-full bg-ambar px-8 font-bold text-madera hover:bg-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-ambar"
      >
        {reintentando ? "Reintentando…" : "Reintentar"}
      </button>
    </main>
  );
}
