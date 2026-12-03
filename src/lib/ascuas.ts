import { useSyncExternalStore } from "react";

export type EstadoAscuas = "activa" | "pausa";

const CLAVE = "comanda:ascuas";
const REDUCIDO = "(prefers-reduced-motion: reduce)";
const suscriptores = new Set<() => void>();
// Copia en memoria por si el navegador no deja guardar
let elegido: EstadoAscuas | null = null;

// Lo elegido en el botón manda; si no se ha elegido nada, con
// «reducir movimiento» las ascuas empiezan en pausa.
function leer(): EstadoAscuas {
  if (elegido) return elegido;
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === "activa" || guardado === "pausa") return guardado;
  } catch {
    // Sin almacenamiento se decide solo por la preferencia del sistema.
  }
  return window.matchMedia(REDUCIDO).matches ? "pausa" : "activa";
}

function suscribir(avisar: () => void) {
  suscriptores.add(avisar);
  const medio = window.matchMedia(REDUCIDO);
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return;
    elegido = null;
    avisar();
  };
  medio.addEventListener("change", avisar);
  window.addEventListener("storage", alCambiarOtraPestana);
  return () => {
    suscriptores.delete(avisar);
    medio.removeEventListener("change", avisar);
    window.removeEventListener("storage", alCambiarOtraPestana);
  };
}

export function cambiarAscuas(estado: EstadoAscuas) {
  elegido = estado;
  try {
    localStorage.setItem(CLAVE, estado);
  } catch {
    // Si no se puede guardar, el cambio dura hasta recargar.
  }
  suscriptores.forEach((avisar) => avisar());
}

// null en el servidor y durante la hidratación: ahí manda solo el CSS.
export function useAscuas(): EstadoAscuas | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}
