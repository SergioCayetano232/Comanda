import { expect, test, type Page } from "@playwright/test";
import { centimos } from "./ayudantes";

// La carta y el carrito, sin pagar: no se crea ningún pedido.

const secciones = (page: Page) => page.locator("h2[id^=sec-]");

function plato(page: Page, nombre: string) {
  return page.locator("li[data-plato]", {
    has: page.getByRole("heading", { name: nombre, exact: true }),
  });
}

async function precioDe(page: Page, nombre: string) {
  return centimos(await plato(page, nombre).locator("span.font-bold").first().innerText());
}

test("el filtro muestra solo la categoría elegida y la guarda en la URL", async ({ page }) => {
  await page.goto("/");
  const filtro = page.getByRole("group", { name: "Filtrar por categoría" });
  await expect(secciones(page)).toHaveCount(5);

  await filtro.getByRole("button", { name: "Brasa" }).click();
  await expect(page).toHaveURL(/\?categoria=brasa$/);
  await expect(secciones(page)).toHaveCount(1);
  await expect(secciones(page)).toHaveText("Brasa");
  await expect(filtro.getByRole("button", { name: "Brasa" })).toHaveAttribute("aria-pressed", "true");

  // El enlace con el filtro abre la carta ya filtrada.
  await page.reload();
  await expect(secciones(page)).toHaveText("Brasa");

  await filtro.getByRole("button", { name: "Todo" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(secciones(page)).toHaveCount(5);
});

test("añadir y cambiar cantidades suma bien el total, y el carrito sobrevive a una recarga", async ({ page }) => {
  await page.goto("/");
  const bravas = await precioDe(page, "Patatas bravas");
  const cana = await precioDe(page, "Caña");

  await page.getByRole("button", { name: "Añadir Patatas bravas al pedido", exact: true }).click();
  const masBravas = page.getByRole("button", { name: "Añadir una unidad: Patatas bravas", exact: true });
  await masBravas.click();
  await masBravas.click();
  await page.getByRole("button", { name: "Quitar una unidad: Patatas bravas", exact: true }).click();
  await page.getByRole("button", { name: "Añadir Caña al pedido", exact: true }).click();

  await expect(plato(page, "Patatas bravas").getByRole("group")).toContainText("2");
  await expect(plato(page, "Caña").getByRole("group")).toContainText("1");

  const esperado = bravas * 2 + cana;
  const comprobarCarrito = async () => {
    const total = page.getByRole("status").filter({ hasText: "Total de" });
    await expect(total).toContainText("Total de 3 productos");
    expect(centimos(await total.locator("span").last().innerText())).toBe(esperado);
    await expect(page.getByRole("group", { name: "Cantidad de Patatas bravas" })).toContainText("2");
    await expect(page.getByRole("group", { name: "Cantidad de Caña" })).toContainText("1");
  };

  await page.goto("/carrito");
  await comprobarCarrito();
  await page.reload();
  await comprobarCarrito();
});
