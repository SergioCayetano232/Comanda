import { expect, test } from "@playwright/test";
import {
  avisoDePago,
  enviarAviso,
  firmar,
  leerPedido,
  llevarAEntregado,
  pedirDesdeLaWeb,
  type PedidoPrueba,
} from "./ayudantes";

// El webhook de Stripe, con avisos firmados con el secreto real.

let pedido: PedidoPrueba | undefined;
test.afterEach(async () => {
  if (pedido) await llevarAEntregado(pedido);
  pedido = undefined;
});

test("un aviso de pago firmado marca el pedido como pagado; repetido no cambia nada; con firma falsa, 400", async ({
  page,
  request,
}) => {
  pedido = await pedirDesdeLaWeb(page, [{ id: "patatas-bravas", cantidad: 1 }]);
  await page.goto("about:blank");
  expect((await leerPedido(pedido.id)).estado).toBe("pendiente_pago");

  const { cuerpo, firma } = avisoDePago(pedido);

  // Firma que no es de Stripe, o sin firma: 400 y el pedido no cambia.
  const falsa = await enviarAviso(request, cuerpo, `t=${Math.floor(Date.now() / 1000)},v1=${"0".repeat(64)}`);
  expect(falsa.status()).toBe(400);
  expect((await enviarAviso(request, cuerpo)).status()).toBe(400);
  expect((await leerPedido(pedido.id)).estado).toBe("pendiente_pago");

  // Firma buena: pagado.
  const buena = await enviarAviso(request, cuerpo, firma);
  expect(buena.status()).toBe(200);
  const pagado = await leerPedido(pedido.id);
  expect(pagado.estado).toBe("pagado");
  expect(pagado.pagado_en).not.toBeNull();

  // El mismo aviso otra vez (Stripe los repite): 200 y nada cambia.
  const repetido = await enviarAviso(request, cuerpo, firmar(cuerpo));
  expect(repetido.status()).toBe(200);
  const despues = await leerPedido(pedido.id);
  expect(despues.estado).toBe("pagado");
  expect(despues.pagado_en).toBe(pagado.pagado_en);
});
