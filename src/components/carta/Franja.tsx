import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

// Franja con foto al empezar una categoría, con el título encima. En el móvil
// llega de borde a borde; en pantallas anchas ocupa la columna de la carta.
export function Franja({
  foto,
  children,
}: {
  foto: StaticImageData;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate -mx-4 flex aspect-[12/5] items-end overflow-clip border-b border-filete sm:mx-0 sm:aspect-[3/1] sm:rounded-t-sm"
    >
      <div className="absolute inset-0 -z-10">
        {/* Foto de ambiente: alt vacío, el título ya dice qué hay */}
        <Image
          src={foto}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 1280px) 750px, (min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>
      {/* Oscurece la parte de abajo para que el título se lea sobre cualquier foto */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-madera via-madera/45 to-madera/5"
      />
      <div className="w-full px-4 pb-3 sm:px-6 sm:pb-4">{children}</div>
    </div>
  );
}
