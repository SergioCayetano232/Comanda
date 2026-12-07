// El id de una categoría o «todo»
export type Filtro = string;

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
      // py-1: el desplazamiento horizontal recorta también en vertical y el anillo
      // de foco sobresale 4 px del botón.
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1"
    >
      {opciones.map((opcion) => {
        const activo = opcion.id === seleccionado;
        return (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(opcion.id)}
            className={`h-11 shrink-0 rounded-full border px-4 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema ${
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
