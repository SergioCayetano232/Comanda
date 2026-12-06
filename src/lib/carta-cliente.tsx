"use client";

import { createContext, use, type ReactNode } from "react";
import type { Plato } from "@/data/carta";

// La página (componente de servidor) lee la carta y la deja aquí para que el
// carrito saque de ella los nombres y los precios.
const PlatosContexto = createContext<Plato[]>([]);

export function ProveedorCarta({
  platos,
  children,
}: {
  platos: Plato[];
  children: ReactNode;
}) {
  return <PlatosContexto value={platos}>{children}</PlatosContexto>;
}

export function usePlatos() {
  return use(PlatosContexto);
}
