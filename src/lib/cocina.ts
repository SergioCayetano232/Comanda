import "server-only";
import { cache } from "react";
import { crearClienteSesion } from "./supabase/sesion";

import {
  NOMBRE_PRUEBA,
  SIGUIENTE,
  type EstadoCocina,
  type PedidoCocina,
  type ResultadoAvance,
} from "./estados-cocina";

type Acceso =
  | { tipo: "sin_sesion" }
  | { tipo: "sin_acceso"; email: string }
  | { tipo: "personal"; email: string };

// ¿Quién está pidiendo la página? Se comprueba la sesión contra Supabase Auth
// (getUser, no solo la cookie) y que esté en la lista de personal activo.
// cache(): una sola comprobación por petición aunque se llame varias veces.
export const comprobarAcceso = cache(async (): Promise<Acceso> => {
  const supabase = await crearClienteSesion();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { tipo: "sin_sesion" };

  const { data: esPersonal, error } = await supabase.rpc("soy_personal");
  if (error) throw new Error(`No se pudo comprobar el acceso: ${error.message}`);
  const email = data.user.email ?? "";
  return esPersonal === true ? { tipo: "personal", email } : { tipo: "sin_acceso", email };
});

// Inicio del día de hoy en Madrid, como instante exacto (tiene en cuenta el
// cambio de hora).
function inicioDeHoyEnMadrid(ahora = new Date()): string {
  const fecha = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
  const desfase =
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Madrid",
      timeZoneName: "longOffset",
    })
      .formatToParts(new Date(`${fecha}T12:00:00Z`))
      .find((p) => p.type === "timeZoneName")
      ?.value.replace("GMT", "") || "+00:00";
  return new Date(`${fecha}T00:00:00${desfase}`).toISOString();
}

type Fila = {
  id: string;
  estado: EstadoCocina;
  total_centimos: number;
  nombre_cliente: string | null;
  pagado_en: string;
  lineas_pedido: {
    id: string;
    nombre: string;
    cantidad: number;
    platos: { orden: number; categorias: { orden: number } | null } | null;
  }[];
};

// Posición de la línea en la carta: primero la categoría, luego el plato. Si
// no se encuentra el plato (no debería pasar), la línea va al final.
const SIN_ORDEN = [Infinity, Infinity] as const;
function posicionEnCarta(l: Fila["lineas_pedido"][number]): readonly [number, number] {
  if (!l.platos?.categorias) return SIN_ORDEN;
  return [l.platos.categorias.orden, l.platos.orden];
}

function aPedido(f: Fila): PedidoCocina {
  return {
    id: f.id,
    numero: f.id.slice(0, 8).toUpperCase(),
    prueba: f.nombre_cliente === NOMBRE_PRUEBA,
    estado: f.estado,
    total: f.total_centimos,
    pagadoEn: f.pagado_en,
    lineas: [...f.lineas_pedido]
      .sort((a, b) => {
        const [ca, pa] = posicionEnCarta(a);
        const [cb, pb] = posicionEnCarta(b);
        return ca - cb || pa - pb || a.nombre.localeCompare(b.nombre, "es");
      })
      .map(({ id, nombre, cantidad }) => ({ id, nombre, cantidad })),
  };
}

// Pedidos pagados hoy, por hora de pago, con las líneas en el orden de la
// carta. Se leen con la sesión del personal: el RLS solo deja ver pedidos
// pagados en adelante y no da emails ni precios de las líneas.
export async function leerPedidosDeHoy(): Promise<PedidoCocina[]> {
  const supabase = await crearClienteSesion();
  const { data, error } = await supabase
    .from("pedidos")
    .select(
      "id, estado, total_centimos, nombre_cliente, pagado_en, lineas_pedido (id, nombre, cantidad, platos (orden, categorias (orden)))",
    )
    .in("estado", ["pagado", "en_preparacion", "listo", "entregado"])
    .gte("pagado_en", inicioDeHoyEnMadrid())
    .order("pagado_en", { ascending: true });
  if (error) throw new Error(`No se pudieron leer los pedidos: ${error.message}`);
  // Sin tipos generados, supabase-js supone listas en las relaciones; línea →
  // plato → categoría es de muchos a uno y PostgREST devuelve un objeto.
  return (data as unknown as Fila[]).map(aPedido);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Pasa un pedido al estado siguiente. «desde» es el estado que veía el panel:
// si otro dispositivo ya lo cambió, no se toca y se avisa.
export async function avanzarPedido(id: unknown, desde: unknown): Promise<ResultadoAvance> {
  if (typeof id !== "string" || !UUID.test(id) || typeof desde !== "string") {
    return { ok: false, motivo: "no_valido" };
  }
  const hacia = SIGUIENTE[desde as EstadoCocina];
  if (!hacia) return { ok: false, motivo: "no_valido" };

  const acceso = await comprobarAcceso();
  if (acceso.tipo !== "personal") return { ok: false, motivo: "sin_acceso" };

  // Con la sesión del personal: el RLS y el trigger vuelven a comprobarlo todo.
  const supabase = await crearClienteSesion();
  const { data, error } = await supabase
    .from("pedidos")
    .update({ estado: hacia })
    .eq("id", id)
    .eq("estado", desde)
    .select("id");
  if (error) {
    console.error(`No se pudo pasar el pedido ${id} de ${desde} a ${hacia}:`, error);
    return { ok: false, motivo: "error" };
  }
  return data.length ? { ok: true } : { ok: false, motivo: "cambiado" };
}
