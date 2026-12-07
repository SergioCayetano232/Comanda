import Image from "next/image";
import type { Plato } from "@/data/carta";
import { RECOMENDADO } from "@/data/fotos";
import { formatearPrecio } from "@/lib/precio";
import { AccionPlato } from "./AccionPlato";

const CONTEXTO = "recomendado de la casa";

// Bloque grande con el plato recomendado, al principio de la carta.
export function Recomendado({ platos }: { platos: Plato[] }) {
  const plato = platos.find((p) => p.id === RECOMENDADO.platoId);
  if (!plato) return null;

  return (
    <section
      data-plato
      aria-labelledby="titulo-recomendado"
      className="mt-10 overflow-hidden rounded-sm border border-filete bg-tabla/80 shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/0.6)] sm:grid sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <div className="group relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[26rem]">
        <Image
          src={RECOMENDADO.foto.src}
          alt={RECOMENDADO.foto.alt}
          fill
          placeholder="blur"
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 52vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
        <p className="flex items-center gap-3 font-versalitas text-lg text-ambar">
          <span aria-hidden="true" className="h-px w-8 bg-ambar" />
          Recomendado de la casa
        </p>
        <h2
          id="titulo-recomendado"
          className="font-serif text-4xl leading-tight font-medium sm:text-5xl"
        >
          {plato.nombre}
        </h2>
        <p className="text-lg text-avena">{plato.descripcion}</p>
        <p className="font-serif italic text-avena">
          Hecho al carbón de encina y servido en su tabla, con sal en escamas.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-double border-filete pt-4">
          <span className="font-serif text-4xl font-medium text-ambar">
            {formatearPrecio(plato.precio)}
          </span>
          <AccionPlato
            id={plato.id}
            nombre={plato.nombre}
            contexto={CONTEXTO}
          />
        </div>
      </div>
    </section>
  );
}
