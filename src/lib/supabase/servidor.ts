import "server-only";
import { createClient } from "@supabase/supabase-js";
import { leerVariable } from "../entorno";

// No hay usuarios: nada de sesiones que guardar ni renovar.
const SIN_SESION = {
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
};

// Cliente para leer la carta con la clave publicable: con ella solo se puede
// leer lo que permiten los GRANT y el RLS (categorías y platos disponibles).
export function crearClienteCarta() {
  return createClient(
    leerVariable("NEXT_PUBLIC_SUPABASE_URL"),
    leerVariable("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    { auth: SIN_SESION },
  );
}

// Cliente con la clave secreta (rol service_role) para crear y actualizar
// pedidos. Solo en el servidor: con ella se salta el RLS.
export function crearClienteAdmin() {
  return createClient(
    leerVariable("NEXT_PUBLIC_SUPABASE_URL"),
    leerVariable("SUPABASE_SECRET_KEY"),
    { auth: SIN_SESION },
  );
}
