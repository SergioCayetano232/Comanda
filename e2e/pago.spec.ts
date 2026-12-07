import { expect, test } from "@playwright/test";
import { llevarAEntregado, pedirDesdeLaWeb, type PedidoPrueba } from "./ayudantes";

// «Pagar» crea el pedido y lleva a Stripe Checkout. La tarjeta no se rellena:
// al terminar, el pedido se lleva a «entregado» y la sesión se caduca.

let pedido: PedidoPrueba | undefined;
test.afterEach(async () => {
  if (pedido) await llevarAEntregado(pedido);
  pedido = undefined;
});

test("«Pagar» lleva a la página de Stripe con el importe del carrito", async ({ page }) => {
  // Chuletón (48,00) + 2 cañas (2,50): 53,00 €
  pedido = await pedirDesdeLaWeb(page, [
    { id: "chuleton", cantidad: 1 },
    { id: "cana", cantidad: 2 },
  ]);
  expect(pedido.total).toBe(5300);

  // La página de Stripe enseña el mismo total, en euros.
  await expect(page.getByText(/53,00\s*€/).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Chuletón de vaca").first()).toBeVisible();
});
