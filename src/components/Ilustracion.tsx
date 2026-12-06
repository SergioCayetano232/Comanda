import type { ReactNode } from "react";

// Grabados de línea dibujados a mano: contorno en crema, sombreado con
// líneas paralelas y algún detalle en ámbar. Son decorativos.
// Una categoría nueva sin dibujo se muestra sin ilustración.
const DIBUJOS: Record<string, ReactNode> = {
  // Pimiento de Padrón
  entrantes: (
    <>
      <path d="M17 15c-4 8-3 18 5 24 4 3 8 2 8-2 0-6-4-11-4-19 0-5-6-7-9-3Z" />
      <path d="M17 15c2-3 7-4 9-1" />
      <path d="M21 13c0-4 2-7 6-8" className="text-ambar" />
      <path d="M26 22l-3 3M27 26l-4 4M28 30l-4 4M28 34l-3 3" />
      <path d="M20 19c-1 5 0 10 2 14" />
    </>
  ),
  // Chuletón con el hueso a un lado y la veta de grasa
  brasa: (
    <>
      <path d="M6 25c0-9 6-15 15-15 5 0 8 2 13 2 6 0 9 5 7 11-1 4 0 8-3 11-5 5-15 6-23 3-6-2-9-6-9-12Z" />
      <path d="M13 13c1 8 1 17-1 25M17 11c1 9 1 19-1 28" />
      <path d="M8 18c2-1 5-1 7 0" />
      <path d="M35 13c5 1 7 5 5 10" className="text-ambar" />
      <path d="M22 18c4 2 9 2 12 0" className="text-ambar" />
      <path d="M22 30l4-4M24 34l7-7M29 35l7-7M33 30l4-4" />
    </>
  ),
  // Barra de pan larga, abierta, con el relleno asomando
  bocadillos: (
    <>
      <path d="M3 24c0-3 9-6 21-6s21 3 21 6c0 2-9 3-21 3S3 26 3 24Z" />
      <path d="M10 22l5-2M19 21l5-2M28 21l5-2M37 22l3-1" />
      <path d="M5 28q3 2 6 0t6 0 6 0 6 0 6 0 6 0 5 0" className="text-ambar" />
      <path d="M5 31c7 3 31 3 38 0" />
      <path d="M10 33l2-2M16 34l2-2M22 34l2-2M28 34l2-2M34 33l2-2" />
    </>
  ),
  // Flan con caramelo, en su plato
  postres: (
    <>
      <path d="M15 20h18l4 15H11Z" />
      <path d="M15 20c2-3 16-3 18 0" className="text-ambar" />
      <path d="M19 21v4M28 21v6" className="text-ambar" />
      <path d="M29 26l2-2M29 31l4-4M27 35l6-6" />
      <path d="M6 37c6 4 30 4 36 0" />
      <path d="M8 39c8 3 24 3 32 0" />
    </>
  ),
  // Copa de vino
  bebidas: (
    <>
      <path d="M16 7h16c0 11-3 17-8 17s-8-6-8-17Z" />
      <path d="M17 13c4 1 10 1 14 0" className="text-ambar" />
      <path d="M20 17l3-3M22 21l6-6M26 22l3-3" />
      <path d="M24 24v14" />
      <path d="M17 41c3-2 11-2 14 0" />
      <path d="M21 9h2" />
    </>
  ),
};

export function Ilustracion({ categoria }: { categoria: string }) {
  if (!Object.hasOwn(DIBUJOS, categoria)) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      // Al pasar el ratón por el título se inclina un poco; con «reducir movimiento», quieta
      className="size-10 shrink-0 text-crema transition-transform duration-300 ease-out motion-safe:group-hover:-rotate-3"
    >
      {DIBUJOS[categoria]}
    </svg>
  );
}
