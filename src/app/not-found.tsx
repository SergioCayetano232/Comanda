import type { Metadata } from "next";
import Link from "next/link";
import { Pie } from "@/components/comun/Pie";

export const metadata: Metadata = {
  title: "Página no encontrada en Taberna La Brasa",
};

export default function NotFound() {
  return (
    <>
      <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-12 pb-16">
        <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
        <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
          Este plato no está en la carta
        </h1>
        <p className="mt-6">La página que buscas no existe o ha cambiado de sitio.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-ambar px-8 text-lg font-bold text-madera hover:bg-crema active:bg-avena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
        >
          Volver a la carta
        </Link>
      </main>
      <Pie />
    </>
  );
}
