"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Carta as DatosCarta } from "@/data/carta";
import { FOTOS_FRANJAS } from "@/data/fotos";
import { FiltroCategorias, type Filtro } from "./FiltroCategorias";
import { Franja } from "./Franja";
import { Ilustracion } from "./Ilustracion";
import { Ornamento } from "./Ornamento";
import { PlatoItem } from "./PlatoItem";

// Un valor que no sea una categoría (enlace viejo o mal escrito) muestra todo.
function leerFiltro(carta: DatosCarta, valor: string | null): Filtro {
  return valor && carta.categorias.some((c) => c.id === valor) ? valor : "todo";
}

// El filtro vive en la URL (?categoria=brasa): se puede compartir, sobrevive a
// una recarga y el botón atrás del navegador vuelve al anterior.
export function Carta({ carta }: { carta: DatosCarta }) {
  return (
    // La página es estática: hasta que el navegador lee la URL se ve la carta entera.
    <Suspense
      fallback={
        <ListaCarta carta={carta} filtro="todo" onCambiar={() => {}} />
      }
    >
      <CartaConFiltro carta={carta} />
    </Suspense>
  );
}

function CartaConFiltro({ carta }: { carta: DatosCarta }) {
  const filtro = leerFiltro(carta, useSearchParams().get("categoria"));

  function cambiar(nuevo: Filtro) {
    if (nuevo === filtro) return;
    const params = new URLSearchParams(window.location.search);
    if (nuevo === "todo") params.delete("categoria");
    else params.set("categoria", nuevo);
    const consulta = params.toString();
    // pushState crea una entrada en el historial; Next actualiza useSearchParams.
    window.history.pushState(
      null,
      "",
      consulta ? `?${consulta}` : window.location.pathname,
    );
  }

  return <ListaCarta carta={carta} filtro={filtro} onCambiar={cambiar} />;
}

function ListaCarta({
  carta,
  filtro,
  onCambiar,
}: {
  carta: DatosCarta;
  filtro: Filtro;
  onCambiar: (filtro: Filtro) => void;
}) {
  const opciones = [{ id: "todo", nombre: "Todo" }, ...carta.categorias];
  const secciones = carta.categorias
    .filter((c) => filtro === "todo" || c.id === filtro)
    .map((c) => ({
      ...c,
      platos: carta.platos.filter((p) => p.categoria === c.id),
    }));

  const total = secciones.reduce((n, s) => n + s.platos.length, 0);

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 border-b border-filete bg-madera px-4 py-3 sm:mx-0 sm:px-0">
        <FiltroCategorias
          opciones={opciones}
          seleccionado={filtro}
          onCambiar={onCambiar}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {total} platos
      </p>

      {secciones.map((seccion, i) => {
        const franja = FOTOS_FRANJAS[seccion.id];
        const titulo = (
          <h2
            id={`sec-${seccion.id}`}
            className={`group flex items-end gap-3 font-versalitas font-medium text-ambar ${
              franja
                ? "text-4xl [text-shadow:0_2px_16px_rgb(28_19_13/0.9)] sm:text-5xl"
                : "border-b-[3px] border-double border-filete pb-2 text-3xl"
            }`}
          >
            <Ilustracion categoria={seccion.id} />
            {seccion.nombre}
          </h2>
        );
        return (
          <section
            key={seccion.id}
            aria-labelledby={`sec-${seccion.id}`}
            className={franja ? "mt-12" : "mt-10"}
          >
            {i > 0 && !franja && <Ornamento className="mb-10" />}
            {franja ? <Franja foto={franja}>{titulo}</Franja> : titulo}
            <ul className="divide-y divide-filete">
              {seccion.platos.map((plato) => (
                <PlatoItem key={plato.id} plato={plato} />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
