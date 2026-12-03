"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIAS, PLATOS, type Categoria } from "@/data/carta";
import { FiltroCategorias, type Filtro } from "./FiltroCategorias";
import { Ilustracion } from "./Ilustracion";
import { Ornamento } from "./Ornamento";
import { PlatoItem } from "./PlatoItem";

const OPCIONES: { id: Filtro; nombre: string }[] = [
  { id: "todo", nombre: "Todo" },
  ...CATEGORIAS,
];

// Un valor que no sea una categoría (enlace viejo o mal escrito) muestra todo.
function leerFiltro(valor: string | null): Filtro {
  return CATEGORIAS.some((c) => c.id === valor) ? (valor as Categoria) : "todo";
}

// El filtro vive en la URL (?categoria=brasa): se puede compartir, sobrevive a
// una recarga y el botón atrás del navegador vuelve al anterior.
export function Carta() {
  return (
    // La página es estática: hasta que el navegador lee la URL se ve la carta entera.
    <Suspense fallback={<ListaCarta filtro="todo" onCambiar={() => {}} />}>
      <CartaConFiltro />
    </Suspense>
  );
}

function CartaConFiltro() {
  const filtro = leerFiltro(useSearchParams().get("categoria"));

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

  return <ListaCarta filtro={filtro} onCambiar={cambiar} />;
}

function ListaCarta({
  filtro,
  onCambiar,
}: {
  filtro: Filtro;
  onCambiar: (filtro: Filtro) => void;
}) {
  const secciones = CATEGORIAS.filter(
    (c) => filtro === "todo" || c.id === filtro,
  ).map((c) => ({
    ...c,
    platos: PLATOS.filter((p) => p.categoria === c.id),
  }));

  const total = secciones.reduce((n, s) => n + s.platos.length, 0);

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 border-b border-filete bg-madera px-4 py-3 sm:mx-0 sm:px-0">
        <FiltroCategorias
          opciones={OPCIONES}
          seleccionado={filtro}
          onCambiar={onCambiar}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {total} platos
      </p>

      {secciones.map((seccion, i) => (
        <section
          key={seccion.id}
          aria-labelledby={`sec-${seccion.id}`}
          className="mt-10"
        >
          {i > 0 && <Ornamento className="mb-10" />}
          <h2
            id={`sec-${seccion.id}`}
            className="group flex items-end gap-3 border-b-[3px] border-double border-filete pb-2 font-versalitas text-3xl font-medium text-ambar"
          >
            <Ilustracion categoria={seccion.id} />
            {seccion.nombre}
          </h2>
          <ul className="divide-y divide-filete">
            {seccion.platos.map((plato) => (
              <PlatoItem key={plato.id} plato={plato} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
