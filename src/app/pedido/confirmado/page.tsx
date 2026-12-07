import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActualizarEstado } from "@/components/pedido/ActualizarEstado";
import { Pie } from "@/components/comun/Pie";
import { VaciarCarrito } from "@/components/pedido/VaciarCarrito";
import { leerPedidoDeSesion, type EstadoPedido } from "@/lib/pedidos";
import { formatearPrecio } from "@/lib/precio";

export const metadata: Metadata = {
  title: "Tu pedido en Taberna La Brasa",
  robots: { index: false },
};

const titulo =
  "mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium";
const enlace =
  "inline-flex min-h-11 items-center text-avena underline decoration-filete underline-offset-4 hover:text-ambar hover:decoration-ambar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema";

const NOMBRE_ESTADO: Record<EstadoPedido, string> = {
  pendiente_pago: "Confirmando el pago",
  pagado: "Pagado, en cola",
  en_preparacion: "En preparación",
  listo: "Listo para recoger",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const TEXTOS: Record<EstadoPedido, { titulo: string; texto: string }> = {
  pendiente_pago: {
    titulo: "Estamos confirmando el pago",
    texto: "Stripe todavía no nos ha avisado del pago. Esta página se actualiza sola.",
  },
  pagado: {
    titulo: "Pedido confirmado",
    texto: "Hemos recibido el pago. Esta página te dirá cuándo está listo.",
  },
  en_preparacion: {
    titulo: "Lo estamos preparando",
    texto: "Tu pedido ya está en la cocina. Esta página te dirá cuándo está listo.",
  },
  listo: {
    titulo: "Listo para recoger",
    texto: "Pasa por la barra y di el número de pedido.",
  },
  entregado: {
    titulo: "Pedido entregado",
    texto: "Gracias por tu pedido. Que aproveche.",
  },
  cancelado: {
    titulo: "Este pedido está cancelado",
    texto: "No se ha cobrado nada. Tu carrito sigue guardado.",
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Stripe manda aquí tras el pago con ?session_id=… El estado que se muestra es
// el de la base de datos, que solo cambia el webhook: llegar a esta página no
// da el pedido por pagado.
export default function PedidoConfirmadoPage({ searchParams }: Props) {
  return (
    <>
      <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-12 pb-16">
        <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
        {/* La URL solo se conoce al pedir la página: lo de dentro se genera entonces */}
        <Suspense fallback={<h1 className={titulo}>Consultando tu pedido…</h1>}>
          <EstadoDelPedido searchParams={searchParams} />
        </Suspense>
      </main>
      <Pie />
    </>
  );
}

async function EstadoDelPedido({ searchParams }: Props) {
  const { session_id } = await searchParams;

  // Si la base de datos falla, el error sube a ./error.tsx. No se captura aquí
  // para no tragarse los errores internos con los que Next corta el renderizado.
  const pedido =
    typeof session_id === "string" ? await leerPedidoDeSesion(session_id) : null;

  if (!pedido) {
    return (
      <>
        <h1 className={titulo}>No encontramos este pedido</h1>
        <p className="mt-6">Revisa el enlace o vuelve a la carta.</p>
        <p className="mt-6">
          <Link href="/" className={enlace}>Ver la carta</Link>
        </p>
      </>
    );
  }

  const { estado } = pedido;

  return (
    <>
      {/* Quien vuelve de pagar ya no necesita el carrito; si el pedido se canceló, se conserva */}
      {estado !== "cancelado" && <VaciarCarrito />}

      {/* role="status": al actualizarse, el lector de pantalla anuncia el cambio */}
      <div role="status">
        <h1 className={titulo}>{TEXTOS[estado].titulo}</h1>
        <p className="mt-6">{TEXTOS[estado].texto}</p>
      </div>

      {/* Mientras Stripe avisa del pago, cada 3 s durante un minuto y luego cada
          15 s; después, mientras la cocina lo prepara, cada 15 s hasta que se entrega. */}
      {estado === "pendiente_pago" && (
        <ActualizarEstado cadaMs={3000} veces={20} luegoCadaMs={15_000} />
      )}
      {["pagado", "en_preparacion", "listo"].includes(estado) && (
        <ActualizarEstado cadaMs={15_000} />
      )}

      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-avena">Número de pedido</dt>
        <dd className="font-bold tracking-wide">{pedido.numero}</dd>
        <dt className="text-avena">Estado</dt>
        <dd className="font-bold">{NOMBRE_ESTADO[estado]}</dd>
      </dl>

      <h2 className="mt-10 border-b border-filete pb-2 font-versalitas text-2xl font-medium text-ambar">
        Lo que has pedido
      </h2>
      <ul className="divide-y divide-filete border-b border-filete">
        {pedido.lineas.map((l) => (
          <li key={l.nombre} className="flex items-baseline justify-between gap-4 py-3">
            <span>
              {l.cantidad}&nbsp;× {l.nombre}
            </span>
            <span className="shrink-0 font-bold">{formatearPrecio(l.subtotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-lg">Total</span>
        <span className="font-serif text-3xl font-medium text-ambar">
          {formatearPrecio(pedido.total)}
        </span>
      </div>
      <p className="mt-1 text-sm text-avena">IVA incluido.</p>

      <p className="mt-10">
        {estado === "cancelado" ? (
          <Link href="/carrito" className={enlace}>Volver a mi pedido</Link>
        ) : (
          <Link href="/" className={enlace}>Volver a la carta</Link>
        )}
      </p>
    </>
  );
}
