import { expect, test } from "@playwright/test";
import {
  avisoDePago,
  enviarAviso,
  leerPedido,
  llevarAEntregado,
  pedirDesdeLaWeb,
  type PedidoPrueba,
} from "./ayudantes";

let pedido: PedidoPrueba | undefined;
test.afterEach(async () => {
  if (pedido) await llevarAEntregado(pedido);
  pedido = undefined;
});

test("sin sesión, el panel manda a la página de entrar", async ({ page }) => {
  await page.goto("/cocina");
  await expect(page).toHaveURL(/\/cocina\/entrar$/);
  await expect(page.getByRole("heading", { name: "Cocina", level: 1 })).toBeVisible();
});

test("la cuenta demo ve el panel y lleva un pedido hasta «entregado»", async ({ browser, request }) => {
  // Un pedido pagado (con un aviso firmado, como el de Stripe) en otra pestaña.
  const cliente = await browser.newPage();
  pedido = await pedirDesdeLaWeb(cliente, [{ id: "croquetas-jamon", cantidad: 2 }]);
  await cliente.close();
  const { cuerpo, firma } = avisoDePago(pedido);
  expect((await enviarAviso(request, cuerpo, firma)).status()).toBe(200);

  const page = await browser.newPage();
  await page.goto("/cocina/entrar");
  await page.getByRole("button", { name: "Entrar como demo" }).click();
  await expect(page).toHaveURL(/\/cocina$/);

  const empezar = page.getByRole("button", { name: `Empezar a preparar: pedido ${pedido.numero}` });
  await expect(empezar).toBeVisible();
  // La ficha dice que es de una prueba.
  await expect(page.locator("li", { has: empezar }).getByText("Prueba automática")).toBeVisible();

  await empezar.click();
  const listo = page.getByRole("button", { name: `Marcar como listo: pedido ${pedido.numero}` });
  await listo.click();
  const entregado = page.getByRole("button", { name: `Entregado: pedido ${pedido.numero}` });
  await entregado.click();

  // Sale de las columnas y pasa a «Entregados hoy».
  const numero = pedido.numero;
  await expect(page.locator("details li").filter({ hasText: numero })).toContainText("Prueba automática");
  await expect.poll(async () => (await leerPedido(numero && pedido!.id)).estado).toBe("entregado");
  await page.close();
});
