import type { Metadata } from "next";
import { FormularioEntrar } from "@/components/FormularioEntrar";

export const metadata: Metadata = {
  title: "Entrar · Cocina · Taberna La Brasa",
  robots: { index: false },
};

// No hay registro: las cuentas del personal se crean a mano en Supabase.
export default function EntrarCocinaPage() {
  return (
    <main id="contenido" className="mx-auto w-full max-w-md px-4 pt-16 pb-16">
      <p className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
      <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
        Cocina
      </h1>
      <p className="mt-6 text-avena">Entrada solo para el personal.</p>
      <FormularioEntrar />
    </main>
  );
}
