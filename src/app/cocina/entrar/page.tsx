import type { Metadata } from "next";
import { BotonDemo, FormularioEntrar } from "@/components/cocina/FormularioEntrar";
import { leerCuentaDemo } from "@/lib/demo";

export const metadata: Metadata = {
  title: "Entrar en la cocina de Taberna La Brasa",
  robots: { index: false },
};

// No hay registro: las cuentas del personal se crean a mano en Supabase.
export default function EntrarCocinaPage() {
  const demo = leerCuentaDemo();

  return (
    <main id="contenido" className="mx-auto w-full max-w-md px-4 pt-16 pb-16">
      <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
      <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
        Cocina
      </h1>

      {/* Solo si están las variables de la cuenta demo */}
      {demo && (
        <section
          aria-labelledby="titulo-demo"
          className="mt-8 rounded-sm border border-filete bg-tabla/80 p-6"
        >
          <h2
            id="titulo-demo"
            className="font-versalitas text-2xl font-medium text-ambar"
          >
            Cuenta de demostración
          </h2>
          <p className="mt-2">
            Para ver el panel sin ser del personal. Es compartida: otros
            visitantes pueden avanzar los mismos pedidos.
          </p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-avena">Correo</dt>
            <dd className="font-bold break-all select-all">{demo.email}</dd>
            <dt className="text-avena">Contraseña</dt>
            <dd className="font-bold break-all select-all">{demo.contrasena}</dd>
          </dl>
          <BotonDemo />
        </section>
      )}

      <FormularioEntrar />
    </main>
  );
}
