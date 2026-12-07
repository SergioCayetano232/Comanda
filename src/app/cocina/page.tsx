import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Tablero } from "@/components/cocina/Tablero";
import { comprobarAcceso, leerPedidosDeHoy } from "@/lib/cocina";
import { salir } from "./acciones";

export const metadata: Metadata = {
  title: "Cocina de Taberna La Brasa",
  robots: { index: false },
};

const contenedor = "mx-auto w-full max-w-7xl px-4 pt-6 pb-16";

export default function CocinaPage() {
  return (
    // Depende de la sesión: se genera en cada petición, dentro de Suspense.
    <Suspense
      fallback={
        <main id="contenido" className={contenedor}>
          <p className="text-avena">Cargando los pedidos…</p>
        </main>
      }
    >
      <Panel />
    </Suspense>
  );
}

async function Panel() {
  // Todo el panel depende de la petición: la sesión (Supabase lee la hora para
  // ver si ha caducado), los pedidos de hoy y la fecha. Sin esto, Next avisa
  // de Date.now() al prerenderizar.
  await connection();
  const acceso = await comprobarAcceso();
  if (acceso.tipo === "sin_sesion") redirect("/cocina/entrar");

  if (acceso.tipo === "sin_acceso") {
    return (
      <main id="contenido" className="mx-auto w-full max-w-md px-4 pt-16 pb-16">
        <p translate="no" className="font-versalitas text-xl text-ambar">Taberna La Brasa</p>
        <h1 className="mt-2 border-b-[3px] border-double border-filete pb-3 font-serif text-4xl font-medium">
          Sin acceso
        </h1>
        <p className="mt-6">
          La cuenta {acceso.email} no está en la lista de personal de cocina.
        </p>
        <form action={salir} className="mt-8">
          <button
            type="submit"
            className="h-12 rounded-full border border-avena/70 px-6 font-bold hover:border-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
          >
            Salir
          </button>
        </form>
      </main>
    );
  }

  const pedidos = await leerPedidosDeHoy();
  const hoy = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <main id="contenido" className={contenedor}>
      <Tablero pedidos={pedidos} email={acceso.email} hoy={hoy} />
    </main>
  );
}
