import type { Metadata } from "next";
import Link from "next/link";
import { Pie } from "@/components/comun/Pie";

export const metadata: Metadata = {
  title: "Pago cancelado en Taberna La Brasa",
  robots: { index: false },
};

const enlace =
  "underline decoration-filete underline-offset-4 hover:text-ambar hover:decoration-ambar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema";

// Stripe manda aquí a quien sale de la página de pago sin pagar. El carrito no
// se toca; el pedido pendiente se cancela solo cuando caduca la sesión de Stripe.
export default function PagoCanceladoPage() {
  return (
    <>
      <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-12 pb-16">
        <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
        <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
          Pago cancelado
        </h1>
        <p className="mt-6">No se ha cobrado nada. Tu pedido sigue guardado.</p>
        <Link
          href="/carrito"
          className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-ambar px-8 text-lg font-bold text-madera hover:bg-crema active:bg-avena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
        >
          Volver a mi pedido
        </Link>
        <p className="mt-6">
          <Link href="/" className={`inline-flex min-h-11 items-center text-avena ${enlace}`}>
            Ver la carta
          </Link>
        </p>
      </main>
      <Pie />
    </>
  );
}
