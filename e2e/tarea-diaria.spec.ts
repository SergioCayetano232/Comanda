import { expect, test } from "@playwright/test";

// La tarea diaria que lanza el cron de Vercel.

test("la tarea diaria rechaza las peticiones sin CRON_SECRET", async ({ request }) => {
  expect((await request.get("/api/tareas/diaria")).status()).toBe(401);
  const otra = await request.get("/api/tareas/diaria", {
    headers: { authorization: "Bearer no-es-la-clave" },
  });
  expect(otra.status()).toBe(401);
});

test("con CRON_SECRET, cancela los pedidos caducados y restablece la cuenta demo", async ({ request }) => {
  test.skip(!process.env.CRON_SECRET, "Falta CRON_SECRET en .env.local");
  const respuesta = await request.get("/api/tareas/diaria", {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  expect(respuesta.status()).toBe(200);
  const cuerpo = await respuesta.json();
  expect(typeof cuerpo.cancelados).toBe("number");
  expect(cuerpo.demo).toBe("restablecida");
});
