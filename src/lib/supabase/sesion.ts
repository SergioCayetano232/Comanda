import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { leerVariable } from "../entorno";

// Cliente con la sesión del personal, guardada en cookies. Usa la clave
// publicable: lo que puede hacer lo deciden los GRANT y el RLS según quién
// haya iniciado sesión. Se crea uno nuevo en cada petición.
export async function crearClienteSesion() {
  const almacen = await cookies();
  return createServerClient(
    leerVariable("NEXT_PUBLIC_SUPABASE_URL"),
    leerVariable("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            for (const { name, value, options } of lista) {
              almacen.set(name, value, options);
            }
          } catch {
            // Desde un componente de servidor no se pueden escribir cookies;
            // la sesión la renueva src/proxy.ts. En las Server Actions sí se puede.
          }
        },
      },
    },
  );
}
