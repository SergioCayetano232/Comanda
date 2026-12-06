import "server-only";
import type Stripe from "stripe";
import { CANTIDAD_MAXIMA } from "./limites";
import { stripe, urlDelSitio } from "./stripe";
import { crearClienteAdmin } from "./supabase/servidor";

// ─── Iniciar el pago ───────────────────────────────────────────────────────

export type LineaEnviada = { id: string; cantidad: number };

export type ResultadoPago =
  | { ok: true; url: string }
  | { ok: false; mensaje: string; noDisponibles?: string[] };

type PedidoCreado = {
  pedido_id: string;
  total_centimos: number;
  lineas: {
    plato_id: string;
    nombre: string;
    precio_unitario_centimos: number;
    cantidad: number;
  }[];
};

// Stripe obliga a que la sesión dure al menos 30 minutos; un minuto de margen.
const DURACION_SESION_S = 31 * 60;

const ERROR_GENERAL =
  "No hemos podido preparar el pago. Inténtalo de nuevo en un momento.";

// Primera comprobación, barata, antes de ir a la base de datos. crear_pedido
// vuelve a comprobarlo todo: esta no sustituye a aquella.
function validarLineas(datos: unknown): LineaEnviada[] | null {
  if (!Array.isArray(datos) || datos.length === 0 || datos.length > 50) {
    return null;
  }
  const ids = new Set<string>();
  for (const l of datos) {
    if (
      typeof l !== "object" ||
      l === null ||
      typeof l.id !== "string" ||
      !Number.isInteger(l.cantidad) ||
      l.cantidad < 1 ||
      l.cantidad > CANTIDAD_MAXIMA ||
      ids.has(l.id)
    ) {
      return null;
    }
    ids.add(l.id);
  }
  // Solo id y cantidad: cualquier otro campo (un precio, un nombre) se descarta.
  return datos.map((l) => ({ id: l.id, cantidad: l.cantidad }));
}

async function cancelarPedido(pedidoId: string) {
  const { error } = await crearClienteAdmin()
    .from("pedidos")
    .update({ estado: "cancelado" })
    .eq("id", pedidoId)
    .eq("estado", "pendiente_pago");
  if (error) console.error(`No se pudo cancelar el pedido ${pedidoId}:`, error);
}

export async function iniciarPago(datos: unknown): Promise<ResultadoPago> {
  const lineas = validarLineas(datos);
  if (!lineas) {
    return { ok: false, mensaje: "El pedido no es válido. Revisa el carrito." };
  }

  // 1. Pedido y líneas en una sola transacción, con los precios de la base de datos.
  const supabase = crearClienteAdmin();
  const { data, error } = await supabase.rpc("crear_pedido", { lineas });
  if (error) {
    if (error.hint === "plato_no_disponible") {
      return {
        ok: false,
        mensaje: "Algunos platos ya no están disponibles.",
        noDisponibles: (error.details ?? "").split(",").filter(Boolean),
      };
    }
    if (["carrito_vacio", "carrito_no_valido", "plato_repetido"].includes(error.hint)) {
      return { ok: false, mensaje: "El pedido no es válido. Revisa el carrito." };
    }
    console.error("crear_pedido ha fallado:", error);
    return { ok: false, mensaje: ERROR_GENERAL };
  }
  const pedido = data as PedidoCreado;

  // 2. Sesión de Stripe Checkout con esas líneas, en euros.
  const sitio = urlDelSitio();
  let sesion: Stripe.Checkout.Session;
  try {
    sesion = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        currency: "eur",
        locale: "es",
        line_items: pedido.lineas.map((l) => ({
          quantity: l.cantidad,
          price_data: {
            currency: "eur",
            unit_amount: l.precio_unitario_centimos,
            product_data: { name: l.nombre },
          },
        })),
        client_reference_id: pedido.pedido_id,
        metadata: { pedido_id: pedido.pedido_id },
        payment_intent_data: { metadata: { pedido_id: pedido.pedido_id } },
        expires_at: Math.floor(Date.now() / 1000) + DURACION_SESION_S,
        success_url: `${sitio}/pedido/confirmado?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${sitio}/pedido/cancelado`,
      },
      // Si la petición se repite por un fallo de red, Stripe no crea otra sesión.
      { idempotencyKey: `pedido-${pedido.pedido_id}` },
    );
  } catch (e) {
    console.error(`Stripe no ha creado la sesión del pedido ${pedido.pedido_id}:`, e);
    await cancelarPedido(pedido.pedido_id);
    return { ok: false, mensaje: ERROR_GENERAL };
  }

  // 3. Se guarda el id de la sesión antes de mandar al cliente a pagar: el
  //    webhook lo exige para marcar el pedido como pagado.
  const { error: errorGuardar } = await supabase
    .from("pedidos")
    .update({ stripe_checkout_session_id: sesion.id })
    .eq("id", pedido.pedido_id)
    .eq("estado", "pendiente_pago");
  if (errorGuardar || !sesion.url) {
    console.error(`No se pudo enlazar la sesión ${sesion.id} al pedido ${pedido.pedido_id}:`, errorGuardar);
    await stripe()
      .checkout.sessions.expire(sesion.id)
      .catch((e) => console.error(`No se pudo caducar la sesión ${sesion.id}:`, e));
    await cancelarPedido(pedido.pedido_id);
    return { ok: false, mensaje: ERROR_GENERAL };
  }

  return { ok: true, url: sesion.url };
}

// ─── Webhook ───────────────────────────────────────────────────────────────

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PedidoGuardado = {
  id: string;
  estado: string;
  total_centimos: number;
  stripe_checkout_session_id: string | null;
};

// Devuelve el pedido de la sesión solo si todo encaja; si no, el motivo.
// Un error de la base de datos se lanza para que el webhook responda 500 y
// Stripe lo reintente.
async function pedidoDeLaSesion(
  sesion: Stripe.Checkout.Session,
): Promise<PedidoGuardado | string> {
  const pedidoId = sesion.metadata?.pedido_id;
  if (!pedidoId) return "sesión sin pedido_id (no es de esta web)";
  // Un id mal formado haría fallar la consulta con un 500 y Stripe lo
  // reintentaría durante días: se descarta aquí.
  if (!UUID.test(pedidoId)) return `pedido_id no válido: ${pedidoId}`;

  const { data, error } = await crearClienteAdmin()
    .from("pedidos")
    .select("id, estado, total_centimos, stripe_checkout_session_id")
    .eq("id", pedidoId)
    .maybeSingle<PedidoGuardado>();
  if (error) throw new Error(`No se pudo leer el pedido ${pedidoId}: ${error.message}`);
  if (!data) return `el pedido ${pedidoId} no existe`;
  if (data.stripe_checkout_session_id !== sesion.id) {
    return `la sesión ${sesion.id} no es la guardada en el pedido ${pedidoId}`;
  }
  return data;
}

export async function marcarPagado(sesion: Stripe.Checkout.Session): Promise<string> {
  if (sesion.payment_status !== "paid") {
    return `pago aún no completado (${sesion.payment_status})`;
  }
  const pedido = await pedidoDeLaSesion(sesion);
  if (typeof pedido === "string") return `ignorado: ${pedido}`;

  if (sesion.amount_total !== pedido.total_centimos || sesion.currency !== "eur") {
    console.error(
      `Importe distinto en el pedido ${pedido.id}: Stripe ${sesion.amount_total} ${sesion.currency}, pedido ${pedido.total_centimos} eur`,
    );
    return "ignorado: el importe o la moneda no coinciden";
  }

  const pagoId =
    typeof sesion.payment_intent === "string"
      ? sesion.payment_intent
      : (sesion.payment_intent?.id ?? null);

  // La condición estado = 'pendiente_pago' hace que un aviso repetido no cambie nada.
  const { data, error } = await crearClienteAdmin()
    .from("pedidos")
    .update({
      estado: "pagado",
      pagado_en: new Date().toISOString(),
      stripe_payment_intent_id: pagoId,
    })
    .eq("id", pedido.id)
    .eq("estado", "pendiente_pago")
    .select("id");
  if (error) throw new Error(`No se pudo marcar como pagado ${pedido.id}: ${error.message}`);
  return data.length ? `pedido ${pedido.id} pagado` : `sin cambios (ya estaba ${pedido.estado})`;
}

export async function marcarCancelado(sesion: Stripe.Checkout.Session): Promise<string> {
  const pedido = await pedidoDeLaSesion(sesion);
  if (typeof pedido === "string") return `ignorado: ${pedido}`;

  const { data, error } = await crearClienteAdmin()
    .from("pedidos")
    .update({ estado: "cancelado" })
    .eq("id", pedido.id)
    .eq("estado", "pendiente_pago")
    .select("id");
  if (error) throw new Error(`No se pudo cancelar ${pedido.id}: ${error.message}`);
  return data.length ? `pedido ${pedido.id} cancelado` : `sin cambios (ya estaba ${pedido.estado})`;
}

// ─── Página de pedido confirmado ───────────────────────────────────────────

export type EstadoPedido =
  | "pendiente_pago"
  | "pagado"
  | "en_preparacion"
  | "listo"
  | "entregado"
  | "cancelado";

export type ResumenPedido = {
  numero: string;
  estado: EstadoPedido;
  total: number;
  lineas: { nombre: string; cantidad: number; subtotal: number }[];
};

// El id de la sesión es largo y aleatorio: quien lo tiene es quien ha pagado.
// Solo se devuelve lo que se muestra; nada de emails ni ids de pago.
export async function leerPedidoDeSesion(
  sesionId: string,
): Promise<ResumenPedido | null> {
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,}$/.test(sesionId)) return null;

  const { data, error } = await crearClienteAdmin()
    .from("pedidos")
    .select("id, estado, total_centimos, lineas_pedido (nombre, cantidad, subtotal_centimos)")
    .eq("stripe_checkout_session_id", sesionId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el pedido de la sesión: ${error.message}`);
  if (!data) return null;

  return {
    // Los 8 primeros caracteres del id bastan para que el cliente lo nombre en el local.
    numero: data.id.slice(0, 8).toUpperCase(),
    estado: data.estado as EstadoPedido,
    total: data.total_centimos,
    lineas: (data.lineas_pedido ?? []).map((l) => ({
      nombre: l.nombre,
      cantidad: l.cantidad,
      subtotal: l.subtotal_centimos,
    })),
  };
}
