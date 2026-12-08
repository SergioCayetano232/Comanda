import { expect, test } from "@playwright/test";

test("una dirección que no existe muestra la página de la taberna", async ({ page }) => {
  const respuesta = await page.goto("/esto-no-existe");
  expect(respuesta?.status()).toBe(404);
  await expect(page).toHaveTitle("Página no encontrada en Taberna La Brasa");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Este plato no está en la carta");

  await page.getByRole("link", { name: "Volver a la carta" }).click();
  await expect(page).toHaveURL("/");
});

for (const [caso, url] of [
  ["sin identificador", "/pedido/confirmado"],
  ["con un identificador que no existe", "/pedido/confirmado?session_id=cs_test_noexiste1234567890"],
]) {
  test(`la confirmación ${caso} dice que no encuentra el pedido`, async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No encontramos este pedido");
    await expect(page.getByRole("link", { name: "Ver la carta" })).toHaveAttribute("href", "/");
  });
}
