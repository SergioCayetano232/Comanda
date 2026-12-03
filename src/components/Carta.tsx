"use client";

import { useState } from "react";
import { CATEGORIAS, PLATOS } from "@/data/carta";
import { FiltroCategorias, type Filtro } from "./FiltroCategorias";
import { PlatoItem } from "./PlatoItem";

const OPCIONES: { id: Filtro; nombre: string }[] = [
  { id: "todo", nombre: "Todo" },
  ...CATEGORIAS,
];

export function Carta() {
  const [filtro, setFiltro] = useState<Filtro>("todo");

  const secciones = CATEGORIAS.filter(
    (c) => filtro === "todo" || c.id === filtro,
  ).map((c) => ({
    ...c,
    platos: PLATOS.filter((p) => p.categoria === c.id),
  }));

  const total = secciones.reduce((n, s) => n + s.platos.length, 0);

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 border-b border-linea bg-papel px-4 py-3">
        <FiltroCategorias
          opciones={OPCIONES}
          seleccionado={filtro}
          onCambiar={setFiltro}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {total} platos
      </p>

      {secciones.map((seccion) => (
        <section
          key={seccion.id}
          aria-labelledby={`sec-${seccion.id}`}
          className="mt-8"
        >
          <h2 id={`sec-${seccion.id}`} className="font-serif text-2xl text-brasa">
            {seccion.nombre}
          </h2>
          <ul className="divide-y divide-linea">
            {seccion.platos.map((plato) => (
              <PlatoItem key={plato.id} plato={plato} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
