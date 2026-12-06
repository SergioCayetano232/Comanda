import { useMemo, useSyncExternalStore } from "react";
import type { Plato } from "@/data/carta";
import { usePlatos } from "./carta-cliente";
import { CANTIDAD_MAXIMA } from "./limites";

export { CANTIDAD_MAXIMA };

// Solo se guardan id y cantidad; nombre y precio salen siempre de la carta,
// así un precio antiguo guardado en el navegador nunca llega al total.
type LineaGuardada = { id: string; cantidad: number };

export type LineaCarrito = Plato & { cantidad: number };

const CLAVE = "comanda:carrito";
const VACIO: LineaGuardada[] = [];

let lineas: LineaGuardada[] | null = null;
const suscriptores = new Set<() => void>();

function leerGuardado(): LineaGuardada[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    if (!Array.isArray(datos)) return VACIO;
    // Descarta lo que no encaje (datos manipulados). Los platos que ya no están
    // en la carta se quitan en useCarrito, que es quien conoce la carta.
    return datos.filter(
      (l): l is LineaGuardada =>
        typeof l?.id === "string" &&
        Number.isInteger(l.cantidad) &&
        l.cantidad > 0 &&
        l.cantidad <= CANTIDAD_MAXIMA,
    );
  } catch {
    return VACIO;
  }
}

function obtener(): LineaGuardada[] {
  if (lineas === null) lineas = leerGuardado();
  return lineas;
}

function guardar(nuevas: LineaGuardada[]) {
  lineas = nuevas;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevas));
  } catch {
    // Sin almacenamiento (modo privado, cuota llena) el carrito sigue en memoria.
  }
  suscriptores.forEach((avisar) => avisar());
}

function suscribir(avisar: () => void) {
  suscriptores.add(avisar);

  // Mantiene sincronizadas varias pestañas abiertas.
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return;
    lineas = leerGuardado();
    avisar();
  };
  window.addEventListener("storage", alCambiarOtraPestana);

  return () => {
    suscriptores.delete(avisar);
    window.removeEventListener("storage", alCambiarOtraPestana);
  };
}

export function cambiarCantidad(id: string, cantidad: number) {
  const n = Math.min(Math.max(0, Math.trunc(cantidad)), CANTIDAD_MAXIMA);
  const actuales = obtener();

  if (n === 0) {
    guardar(actuales.filter((l) => l.id !== id));
  } else if (actuales.some((l) => l.id === id)) {
    guardar(actuales.map((l) => (l.id === id ? { ...l, cantidad: n } : l)));
  } else {
    guardar([...actuales, { id, cantidad: n }]);
  }
}

export function anadir(id: string) {
  const actual = obtener().find((l) => l.id === id)?.cantidad ?? 0;
  cambiarCantidad(id, actual + 1);
}

export function quitar(id: string) {
  cambiarCantidad(id, 0);
}

export function vaciar() {
  guardar([]);
}

const sinSuscripcion = () => () => {};

export function useCarrito() {
  // En el servidor y durante la hidratación el carrito está vacío; justo después
  // React vuelve a pintar con lo guardado en el navegador.
  const guardadas = useSyncExternalStore(suscribir, obtener, () => VACIO);
  const platos = usePlatos();
  // false en el servidor y en la hidratación: evita mostrar «vacío» antes de leer lo guardado.
  const cargado = useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );

  return useMemo(() => {
    const items: LineaCarrito[] = guardadas.flatMap((l) => {
      // Un plato retirado o no disponible desaparece del pedido sin dar error.
      const plato = platos.find((p) => p.id === l.id);
      return plato ? [{ ...plato, cantidad: l.cantidad }] : [];
    });

    return {
      cargado,
      lineas: items,
      unidades: items.reduce((n, l) => n + l.cantidad, 0),
      total: items.reduce((n, l) => n + l.precio * l.cantidad, 0),
      cantidadDe: (id: string) =>
        items.find((l) => l.id === id)?.cantidad ?? 0,
    };
  }, [guardadas, platos, cargado]);
}
