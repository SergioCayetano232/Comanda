"use server";

import { iniciarPago as iniciar, type ResultadoPago } from "@/lib/pedidos";

// Lo llama el botón «Pagar». Lo que llega del navegador se trata como dato
// desconocido: solo se usan los ids y las cantidades, y se validan en el servidor.
export async function iniciarPago(lineas: unknown): Promise<ResultadoPago> {
  return iniciar(lineas);
}
