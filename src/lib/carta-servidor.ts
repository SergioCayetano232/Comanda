import "server-only";
import { cacheLife } from "next/cache";
import {
  NOMBRES_ALERGENOS,
  type Alergeno,
  type Carta,
  type Categoria,
  type Plato,
} from "@/data/carta";
import { crearClienteCarta } from "./supabase/servidor";

// Si la base de datos no contesta en este tiempo, la consulta falla en vez de
// dejar la página esperando. Cuenta también los reintentos de supabase-js.
const TIEMPO_MAXIMO_MS = 5000;

const esTexto = (v: unknown): v is string =>
  typeof v === "string" && v.trim() !== "";

const esAlergeno = (v: unknown): v is Alergeno =>
  typeof v === "string" && Object.hasOwn(NOMBRES_ALERGENOS, v);

function aCategoria(fila: Record<string, unknown>): Categoria | null {
  if (!esTexto(fila.id) || !esTexto(fila.nombre)) return null;
  return { id: fila.id, nombre: fila.nombre };
}

function aPlato(fila: Record<string, unknown>): Plato | null {
  const { id, nombre, descripcion, categoria_id, precio_centimos, alergenos } =
    fila;
  if (
    !esTexto(id) ||
    !esTexto(nombre) ||
    typeof descripcion !== "string" ||
    !esTexto(categoria_id) ||
    !Number.isInteger(precio_centimos) ||
    (precio_centimos as number) <= 0 ||
    !Array.isArray(alergenos) ||
    !alergenos.every(esAlergeno)
  ) {
    return null;
  }
  return {
    id,
    nombre,
    descripcion,
    categoria: categoria_id,
    precio: precio_centimos as number,
    alergenos,
  };
}

// Lee la carta de Supabase. El resultado se guarda en caché: la página se genera
// con él en el build y se rehace en segundo plano cada 5 minutos, así que la
// base de datos no se consulta en cada visita.
// Si la consulta falla, lanza un error: un fallo no se guarda en caché y la
// página muestra app/error.tsx (o la última carta buena, si aún está en caché).
export async function obtenerCarta(): Promise<Carta> {
  "use cache";
  cacheLife({
    stale: 5 * 60,
    revalidate: 5 * 60,
    // Sin visitas en un día, la siguiente espera a una carta recién leída.
    expire: 24 * 60 * 60,
  });

  const supabase = crearClienteCarta();
  const limite = AbortSignal.timeout(TIEMPO_MAXIMO_MS);
  const [cats, plts] = await Promise.all([
    supabase
      .from("categorias")
      .select("id, nombre")
      .order("orden")
      .abortSignal(limite),
    supabase
      .from("platos")
      .select(
        "id, nombre, descripcion, categoria_id, precio_centimos, alergenos",
      )
      .eq("disponible", true)
      .order("orden")
      .abortSignal(limite),
  ]);

  if (cats.error) {
    throw new Error(`No se pudieron leer las categorías: ${cats.error.message}`);
  }
  if (plts.error) {
    throw new Error(`No se pudieron leer los platos: ${plts.error.message}`);
  }

  const categorias = cats.data.flatMap((f) => aCategoria(f) ?? []);
  const idsCategorias = new Set(categorias.map((c) => c.id));

  const platos: Plato[] = [];
  for (const fila of plts.data) {
    const plato = aPlato(fila);
    if (plato && idsCategorias.has(plato.categoria)) platos.push(plato);
    else console.warn("Plato descartado de la carta por datos no válidos:", fila.id);
  }

  // Una carta vacía suele ser un fallo de permisos (RLS sin política o sin GRANT
  // devuelve cero filas, no un error): mejor la página de error que guardarla.
  if (platos.length === 0) {
    throw new Error("La carta ha llegado vacía.");
  }

  // Solo las categorías con algún plato disponible
  return {
    categorias: categorias.filter((c) => platos.some((p) => p.categoria === c.id)),
    platos,
  };
}
