"use server";

import { redirect } from "next/navigation";
import { avanzarPedido } from "@/lib/cocina";
import { leerCuentaDemo, restablecerCuentaDemo } from "@/lib/demo";
import type { ResultadoAvance } from "@/lib/estados-cocina";
import { crearClienteSesion } from "@/lib/supabase/sesion";

// email: lo escrito, para volver a ponerlo en el campo; React vacía el
// formulario al terminar la acción.
// campos: los que tienen el error, para marcarlos y llevar el foco al primero.
export type EstadoEntrar = {
  error: string | null;
  email?: string;
  campos?: ("email" | "contrasena")[];
};

export async function entrar(
  _anterior: EstadoEntrar,
  datos: FormData,
): Promise<EstadoEntrar> {
  const email = String(datos.get("email") ?? "").trim();
  const contrasena = String(datos.get("contrasena") ?? "");
  if (!email || !contrasena) {
    const campos = (["email", "contrasena"] as const).filter((c) =>
      c === "email" ? !email : !contrasena,
    );
    return { error: "Escribe el correo y la contraseña.", email, campos };
  }

  const supabase = await crearClienteSesion();
  const { error } = await supabase.auth.signInWithPassword({ email, password: contrasena });
  if (error) {
    // El mismo mensaje para correo y contraseña: no revela qué cuentas existen.
    return {
      error: "El correo o la contraseña no son correctos. Revísalos y vuelve a intentarlo.",
      email,
      campos: ["email", "contrasena"],
    };
  }
  return { ...(await comprobarPersonal(supabase)), email };
}

// «Entrar como demo». Primero se intenta con los datos guardados; solo si
// fallan (alguien los ha cambiado) se restablecen con la clave secreta y se
// vuelve a intentar. Restablecerlos siempre cerraría la sesión de los demás
// visitantes que estén dentro con la demo.
export async function entrarComoDemo(): Promise<EstadoEntrar> {
  const cuenta = leerCuentaDemo();
  if (!cuenta) return { error: "La cuenta de demostración no está disponible ahora. Prueba más tarde." };

  const supabase = await crearClienteSesion();
  const credenciales = { email: cuenta.email, password: cuenta.contrasena };
  let { error } = await supabase.auth.signInWithPassword(credenciales);
  if (error) {
    try {
      await restablecerCuentaDemo(cuenta);
    } catch (e) {
      console.error(e);
      return { error: "No se pudo preparar la cuenta de demostración. Prueba otra vez." };
    }
    ({ error } = await supabase.auth.signInWithPassword(credenciales));
    if (error) return { error: "No se pudo entrar con la cuenta de demostración. Prueba otra vez en un momento." };
  }
  return comprobarPersonal(supabase);
}

// Tener cuenta no basta: tiene que estar en la lista de personal.
async function comprobarPersonal(
  supabase: Awaited<ReturnType<typeof crearClienteSesion>>,
): Promise<EstadoEntrar> {
  const { data: esPersonal } = await supabase.rpc("soy_personal");
  if (esPersonal !== true) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene acceso al panel de cocina. Entra con una cuenta del personal." };
  }

  redirect("/cocina");
}

export async function salir() {
  const supabase = await crearClienteSesion();
  await supabase.auth.signOut();
  redirect("/cocina/entrar");
}

export async function avanzar(id: unknown, desde: unknown): Promise<ResultadoAvance> {
  return avanzarPedido(id, desde);
}
