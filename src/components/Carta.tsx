"use client";

import {
  AnimatePresence,
  motion,
  preloadFeatures,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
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

  // Con «reducir movimiento» no se anima nada: los cambios son instantáneos.
  const reducido = useReducedMotion() ?? false;
  // El código que recoloca las secciones (unos 14 KB) no se descarga con la
  // página: se pide cuando la barra del filtro aparece en pantalla, para que
  // esté listo antes del primer cambio, también en el móvil.
  const refFiltro = useRef<HTMLDivElement>(null);
  const filtroVisto = useInView(refFiltro, { once: true });
  const recolocar = filtroVisto && !reducido;
  useEffect(() => {
    if (recolocar) void preloadFeatures();
  }, [recolocar]);
  const transicion = reducido
    ? { duration: 0 }
    : { duration: 0.35, ease: [0.25, 0.8, 0.3, 1] as const };

  return (
    <>
      <div
        ref={refFiltro}
        className="sticky top-0 z-10 -mx-4 border-b border-filete bg-madera px-4 pt-2 pb-3 sm:mx-0 sm:px-0"
      >
        <FiltroCategorias
          opciones={opciones}
          seleccionado={filtro}
          onCambiar={onCambiar}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {total} platos
      </p>

      {/* Al cambiar de categoría, las secciones que salen se desvanecen y las
          que quedan se recolocan en su sitio nuevo con transform. */}
      <div className="relative">
        <AnimatePresence initial={false} mode="popLayout">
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
              <motion.section
                key={seccion.id}
                layout={recolocar ? "position" : false}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transicion}
                aria-labelledby={`sec-${seccion.id}`}
                className={franja ? "mt-12" : "mt-10"}
              >
                {i > 0 && !franja && <Ornamento className="mb-10" />}
                <Aparecer reducido={reducido}>
                  {franja ? <Franja foto={franja}>{titulo}</Franja> : titulo}
                </Aparecer>
                <ul className="divide-y divide-filete">
                  {seccion.platos.map((plato) => (
                    <PlatoItem key={plato.id} plato={plato} />
                  ))}
                </ul>
              </motion.section>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}

// La franja y el título aparecen al llegar a ellos; los platos no. Va con
// useInView y no con whileInView porque AnimatePresence, con initial={false},
// se salta la animación inicial de todo lo que lleva dentro.
// El HTML del servidor los trae visibles, para que se vean aunque el script
// tarde o falle. Al cargar, se ocultan solo los que quedan por debajo de la
// pantalla, y sin animación: nadie los ve desaparecer.
function Aparecer({
  reducido,
  children,
}: {
  reducido: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.3 });
  const [esperando, setEsperando] = useState(false);

  useEffect(() => {
    const caja = ref.current?.getBoundingClientRect();
    if (caja && caja.top > window.innerHeight) setEsperando(true);
  }, []);

  const oculto = esperando && !visto && !reducido;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={oculto ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
      transition={
        oculto || reducido
          ? { duration: 0 }
          : { duration: 0.6, ease: "easeOut" }
      }
    >
      {children}
    </motion.div>
  );
}
