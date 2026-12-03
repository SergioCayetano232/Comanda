import { NOMBRES_ALERGENOS, type Plato } from "@/data/carta";
import { formatearPrecio } from "@/lib/precio";
import { AccionPlato } from "./AccionPlato";

export function PlatoItem({ plato }: { plato: Plato }) {
  const alergenos = plato.alergenos.map((a) => NOMBRES_ALERGENOS[a]);

  return (
    <li className="py-4">
      <div className="flex items-baseline gap-2">
        <h3 className="font-serif text-lg leading-snug">{plato.nombre}</h3>
        {/* Puntos guía entre el nombre y el precio, como en una carta impresa */}
        <span
          aria-hidden="true"
          className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-gris/60"
        />
        <span className="shrink-0 font-semibold">
          {formatearPrecio(plato.precio)}
        </span>
      </div>
      <p className="mt-1 text-gris">{plato.descripcion}</p>
      <div className="mt-2 flex items-center justify-between gap-4">
        <p className="text-sm text-gris">
          {alergenos.length > 0
            ? `Alérgenos: ${alergenos.join(", ")}`
            : "Sin alérgenos"}
        </p>
        <div className="shrink-0">
          <AccionPlato id={plato.id} nombre={plato.nombre} />
        </div>
      </div>
    </li>
  );
}
