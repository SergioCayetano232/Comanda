"use server";

import { redirect } from "next/navigation";
import { avanzarPedido } from "@/lib/cocina";
import type { ResultadoAvance } from "@/lib/estados-cocina";
import { crearClienteSesion } from "@/lib/supabase/sesion";

export type EstadoEntrar = { error: string | null };

export async function entrar(
  _anterior: EstadoEntrar,
  datos: FormData,
): Promise<EstadoEntrar> {
  const email = String(datos.get("email") ?? "").trim();
  const contrasena = String(datos.get("contrasena") ?? "");
  if (!email || !contrasena) {
    return { error: "Escribe el correo y la contraseña." };
  }

  const supabase = await crearClienteSesion();
  const { error } = await supabase.auth.signInWithPassword({ email, password: contrasena });
  if (error) {
    // El mismo mensaje para correo y contraseña: no revela qué cuentas existen.
    return { error: "El correo o la contraseña no son correctos." };
  }

  // Tener cuenta no basta: tiene que estar en la lista de personal.
  const { data: esPersonal } = await supabase.rpc("soy_personal");
  if (esPersonal !== true) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene acceso al panel de cocina." };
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
