import "server-only";
import { createClient } from "@supabase/supabase-js";

function variable(nombre: string, valor: string | undefined): string {
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}.`);
  return valor;
}

// Cliente para leer la carta desde el servidor con la clave publicable: con ella
// solo se puede leer lo que permiten los GRANT y el RLS (categorías y platos
// disponibles). Los pedidos necesitarán otro cliente con la clave secreta.
export function crearClienteCarta() {
  return createClient(
    variable("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    variable(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
    {
      // No hay usuarios: nada de sesiones que guardar ni renovar.
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
