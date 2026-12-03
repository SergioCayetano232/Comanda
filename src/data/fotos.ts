import type { StaticImageData } from "next/image";
import cabecera from "../../public/fotos/cabecera.jpg";
import chorizo from "../../public/fotos/chorizo.jpg";
import chuleton from "../../public/fotos/chuleton.jpg";
import costillas from "../../public/fotos/costillas.jpg";
import pollo from "../../public/fotos/pollo.jpg";
import pulpo from "../../public/fotos/pulpo.jpg";

// Importadas de forma estática: Next conoce su tamaño y genera el desenfoque de carga.
export type Foto = { src: StaticImageData; alt: string };

export const FOTO_CABECERA: Foto = {
  src: cabecera,
  alt: "Brasas de carbón encendidas en una parrilla, soltando chispas",
};

// Solo los platos de la brasa llevan foto. Créditos en el README.
export const FOTOS_PLATOS: Record<string, Foto> = {
  chuleton: {
    src: chuleton,
    alt: "Chuletón con hueso sobre la parrilla, con brasas debajo",
  },
  "costillas-cerdo": {
    src: costillas,
    alt: "Costillares de cerdo dorados en una parrilla redonda",
  },
  "pollo-piezas": {
    src: pollo,
    alt: "Muslos y alitas de pollo en la parrilla, de noche",
  },
  "chorizo-criollo": {
    src: chorizo,
    alt: "Dos chorizos con pimentón sobre la rejilla",
  },
  "pulpo-brasa": {
    src: pulpo,
    alt: "Tentáculo de pulpo sobre la parrilla, con la llama debajo",
  },
};
