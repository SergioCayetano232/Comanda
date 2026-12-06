import { createBrowserClient } from "@supabase/ssr";

// Cliente del navegador para el panel de cocina (solo para Realtime). La clave
// publicable es pública por diseño: lo que se ve lo decide el RLS con la
// sesión del personal, que lee de las cookies.
let cliente: ReturnType<typeof createBrowserClient> | null = null;

export function clienteNavegador() {
  cliente ??= createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
  return cliente;
}
