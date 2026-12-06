"use client";

import { useEffect } from "react";
import { vaciar } from "@/lib/carrito";

// Vacía el carrito guardado en el navegador al montarse. No pinta nada.
export function VaciarCarrito() {
  useEffect(() => {
    vaciar();
  }, []);
  return null;
}
