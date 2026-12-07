"use client";

import { useActionState } from "react";
import { entrar, entrarComoDemo, type EstadoEntrar } from "@/app/cocina/acciones";

const campo =
  "mt-2 block h-14 w-full rounded-sm border border-avena/70 bg-tabla px-4 text-lg text-crema placeholder:text-avena/70 focus-visible:border-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema";

export function FormularioEntrar() {
  const [estado, accion, enviando] = useActionState<EstadoEntrar, FormData>(entrar, {
    error: null,
  });

  return (
    <form action={accion} className="mt-8 space-y-6" noValidate>
      <div>
        <label htmlFor="email" className="text-lg">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          spellCheck={false}
          defaultValue={estado.email}
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="contrasena" className="text-lg">
          Contraseña
        </label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          className={campo}
        />
      </div>
      {/* Siempre presente para que el lector de pantalla anuncie el error */}
      <p role="alert" className="font-bold text-crema empty:hidden">
        {estado.error}
      </p>
      <button
        type="submit"
        // aria-disabled y no disabled: el botón conserva el foco del teclado
        aria-disabled={enviando}
        onClick={(e) => enviando && e.preventDefault()}
        className="h-14 w-full rounded-full bg-ambar text-lg font-bold text-madera hover:bg-crema active:bg-avena focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-wait aria-disabled:opacity-70 aria-disabled:hover:bg-ambar"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

// Entra con la cuenta de demostración: el servidor ya conoce sus datos.
export function BotonDemo() {
  const [estado, accion, enviando] = useActionState<EstadoEntrar, FormData>(
    entrarComoDemo,
    { error: null },
  );

  return (
    <form action={accion} className="mt-6">
      <p role="alert" className="mb-4 font-bold text-crema empty:hidden">
        {estado.error}
      </p>
      <button
        type="submit"
        aria-disabled={enviando}
        onClick={(e) => enviando && e.preventDefault()}
        className="h-14 w-full rounded-full border border-ambar text-lg font-bold text-ambar hover:bg-ambar hover:text-madera active:bg-ambar/80 active:text-madera focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema aria-disabled:cursor-wait aria-disabled:opacity-70 aria-disabled:hover:bg-transparent aria-disabled:hover:text-ambar"
      >
        {enviando ? "Entrando…" : "Entrar como demo"}
      </button>
    </form>
  );
}
