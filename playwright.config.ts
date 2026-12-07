import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Las pruebas usan el mismo proyecto de Supabase y las mismas claves de Stripe
// (modo de prueba) que la demo: se cargan de .env.local para los ayudantes que
// preparan y limpian los pedidos. El servidor de Next las lee por su cuenta.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PUERTO = 3123;

export default defineConfig({
  testDir: "e2e",
  // Una prueba cada vez: comparten la cuenta demo y el panel de cocina.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    // El Chrome instalado en el equipo: no hace falta descargar navegadores.
    channel: "chrome",
    viewport: { width: 1280, height: 800 },
    locale: "es-ES",
    // Sin animaciones: las pruebas no esperan a que terminen.
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  // Build de producción en otro puerto: no molesta al `next dev` del 3000.
  webServer: {
    command: `npm run build && npm run start -- -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
