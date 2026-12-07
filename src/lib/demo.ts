import "server-only";
import { crearClienteAdmin } from "./supabase/servidor";

// Cuenta de cocina de demostración para quien vea el portafolio. Sus datos de
// acceso se muestran en /cocina/entrar, así que cualquiera puede cambiarlos
// con la sesión abierta. Si el botón no puede entrar, y una vez al día, se
// vuelven a poner los de las variables de entorno con la clave secreta.
export type CuentaDemo = { id: string; email: string; contrasena: string };

// null si falta alguna variable: entonces no se ofrece la cuenta.
export function leerCuentaDemo(): CuentaDemo | null {
  const id = process.env.COCINA_DEMO_ID;
  const email = process.env.COCINA_DEMO_EMAIL;
  const contrasena = process.env.COCINA_DEMO_CONTRASENA;
  if (!id || !email || !contrasena) return null;
  return { id, email, contrasena };
}

export async function restablecerCuentaDemo(cuenta: CuentaDemo) {
  const { error } = await crearClienteAdmin().auth.admin.updateUserById(cuenta.id, {
    email: cuenta.email,
    password: cuenta.contrasena,
    email_confirm: true,
  });
  if (error) throw new Error(`No se pudo restablecer la cuenta demo: ${error.message}`);
}
