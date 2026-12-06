import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Solo para /cocina: renueva la sesión del personal antes de cada petición
// (los componentes de servidor no pueden escribir cookies) y manda a la página
// de entrada a quien no tiene sesión. Es una comprobación rápida: la de verdad
// (sesión válida y estar en la lista de personal) se hace en el servidor y en
// el RLS.
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista, cabeceras) => {
          for (const { name, value } of lista) request.cookies.set(name, value);
          respuesta = NextResponse.next({ request });
          for (const { name, value, options } of lista) {
            respuesta.cookies.set(name, value, options);
          }
          // Evita que una caché intermedia sirva la cookie de sesión a otra persona.
          for (const [clave, valor] of Object.entries(cabeceras ?? {})) {
            respuesta.headers.set(clave, valor);
          }
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const enEntrar = request.nextUrl.pathname === "/cocina/entrar";

  if (!data?.claims && !enEntrar) {
    const destino = NextResponse.redirect(new URL("/cocina/entrar", request.url));
    for (const cookie of respuesta.cookies.getAll()) destino.cookies.set(cookie);
    return destino;
  }
  return respuesta;
}

export const config = {
  matcher: ["/cocina", "/cocina/:path*"],
};
