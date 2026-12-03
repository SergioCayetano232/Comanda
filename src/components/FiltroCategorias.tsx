import type { Categoria } from "@/data/carta";

export type Filtro = Categoria | "todo";

type Props = {
  opciones: { id: Filtro; nombre: string }[];
  seleccionado: Filtro;
  onCambiar: (filtro: Filtro) => void;
};

// Botones con aria-pressed: se recorren con Tab y se activan con Intro o Espacio,
// y el lector de pantalla anuncia cuál está pulsado.
export function FiltroCategorias({ opciones, seleccionado, onCambiar }: Props) {
  return (
    <div
      role="group"
      aria-label="Filtrar por categoría"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
    >
      {opciones.map((opcion) => {
        const activo = opcion.id === seleccionado;
        return (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(opcion.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema ${
              activo
                ? "border-ambar bg-ambar text-madera"
                : "border-avena/70 text-crema hover:border-crema active:bg-tabla"
            }`}
          >
            {opcion.nombre}
          </button>
        );
      })}
    </div>
  );
}
