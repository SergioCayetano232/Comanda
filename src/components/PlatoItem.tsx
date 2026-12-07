import Image from "next/image";
import { NOMBRES_ALERGENOS, type Plato } from "@/data/carta";
import { FOTOS_PLATOS } from "@/data/fotos";
import { formatearPrecio } from "@/lib/precio";
import { AccionPlato } from "./AccionPlato";

export function PlatoItem({ plato }: { plato: Plato }) {
  const alergenos = plato.alergenos.map((a) => NOMBRES_ALERGENOS[a]);
  const foto = FOTOS_PLATOS[plato.id];

  return (
    <li data-plato className="group relative isolate flex gap-4 py-4">
      {/* Brillo cálido detrás de la fila al pasar el ratón: solo cambia la opacidad */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 inset-y-1 -z-10 rounded-sm bg-[radial-gradient(ellipse_70%_90%_at_12%_50%,rgb(242_137_59/0.13),transparent_75%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
      />
      {foto && (
        // El zoom se queda dentro del marco gracias a overflow-hidden.
        <div className="relative mt-1 size-20 shrink-0 self-start overflow-hidden rounded-sm border border-filete sm:size-24">
          <Image
            src={foto.src}
            alt=""
            fill
            placeholder="blur"
            sizes="96px"
            className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <h3 className="font-serif text-xl font-medium leading-snug">
            {plato.nombre}
          </h3>
          {/* Puntos guía entre el nombre y el precio, como en una carta impresa */}
          <span
            aria-hidden="true"
            className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-avena/50"
          />
          <span className="shrink-0 text-lg font-bold">
            {formatearPrecio(plato.precio)}
          </span>
        </div>
        <p className="mt-1 text-avena">{plato.descripcion}</p>
        <div className="mt-2 flex items-center justify-between gap-4">
          <p className="text-[0.9375rem] text-avena">
            {alergenos.length > 0
              ? `Alérgenos: ${alergenos.join(", ")}`
              : "Sin alérgenos"}
          </p>
          <div className="shrink-0">
            <AccionPlato id={plato.id} nombre={plato.nombre} />
          </div>
        </div>
      </div>
    </li>
  );
}
