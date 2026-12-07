import { createHash, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { leerCuentaDemo, restablecerCuentaDemo } from "@/lib/demo";
import { crearClienteAdmin } from "@/lib/supabase/servidor";

// Tarea diaria. La lanza el cron de Vercel (vercel.json) con la cabecera
// «Authorization: Bearer <CRON_SECRET>». Hace dos cosas:
//   1. Cancela los pedidos de más de 35 minutos que siguen sin pagar.
//   2. Restablece el correo y la contraseña de la cuenta demo.
// La consulta del punto 1 también evita que Supabase pause el proyecto por
// falta de actividad.
//   401: sin la clave o con otra.
//   500: algo ha fallado (el detalle, en el log).
export async function GET(request: Request) {
  // Siempre en el momento de la petición, nunca prerenderizada.
  await connection();

  if (!autorizado(request.headers.get("authorization"))) {
    return new Response("No autorizado.", { status: 401 });
  }

  let ok = true;

  const { data: cancelados, error } = await crearClienteAdmin().rpc(
    "cancelar_pedidos_caducados",
  );
  if (error) {
    console.error("Tarea diaria: no se pudieron cancelar los pedidos caducados:", error);
    ok = false;
  }

  let demo = "sin configurar";
  const cuenta = leerCuentaDemo();
  if (cuenta) {
    try {
      await restablecerCuentaDemo(cuenta);
      demo = "restablecida";
    } catch (e) {
      console.error("Tarea diaria:", e);
      demo = "error";
      ok = false;
    }
  }

  const resultado = { cancelados: error ? null : cancelados, demo };
  console.info("Tarea diaria:", JSON.stringify(resultado));
  return Response.json(resultado, { status: ok ? 200 : 500 });
}

// Compara resúmenes de igual longitud para no dar pistas por el tiempo de respuesta.
function autorizado(cabecera: string | null): boolean {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || !cabecera) return false;
  const resumen = (texto: string) => createHash("sha256").update(texto).digest();
  return timingSafeEqual(resumen(cabecera), resumen(`Bearer ${secreto}`));
}
