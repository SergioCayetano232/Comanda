import type { StaticImageData } from "next/image";
import cabecera from "../../public/fotos/cabecera.jpg";
import cabeceraVertical from "../../public/fotos/cabecera-vertical.jpg";
import chorizo from "../../public/fotos/chorizo.jpg";
import chuleton from "../../public/fotos/chuleton.jpg";
import costillas from "../../public/fotos/costillas.jpg";
import pollo from "../../public/fotos/pollo.jpg";
import franjaBebidas from "../../public/fotos/franja-bebidas.jpg";
import franjaBocadillos from "../../public/fotos/franja-bocadillos.jpg";
import franjaBrasa from "../../public/fotos/franja-brasa.jpg";
import franjaEntrantes from "../../public/fotos/franja-entrantes.jpg";
import franjaPostres from "../../public/fotos/franja-postres.jpg";
import pulpo from "../../public/fotos/pulpo.jpg";
import recomendado from "../../public/fotos/recomendado.jpg";

// Importadas de forma estática: Next conoce su tamaño y genera el desenfoque de carga.
export type Foto = { src: StaticImageData; alt: string };

// Brasas de carbón soltando chispas. Es de ambiente y se usa con alt vacío.
export const FOTO_CABECERA: StaticImageData = cabecera;
// La misma foto recortada en vertical, para pantallas más altas que anchas.
export const FOTO_CABECERA_VERTICAL: StaticImageData = cabeceraVertical;

// Fotos de los platos. En la lista de la carta van con alt vacío porque el
// nombre está al lado. Créditos en el README.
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

// Franja con foto al empezar cada categoría. Son de ambiente: alt vacío.
// Una categoría nueva sin foto se muestra sin franja.
export const FOTOS_FRANJAS: Record<string, StaticImageData> = {
  entrantes: franjaEntrantes,
  brasa: franjaBrasa,
  bocadillos: franjaBocadillos,
  postres: franjaPostres,
  bebidas: franjaBebidas,
};

// «Recomendado de la casa»: fijo en el código. Si el plato no está en la
// carta (no disponible), el bloque no se muestra.
export const RECOMENDADO: { platoId: string; foto: Foto } = {
  platoId: "chuleton",
  foto: {
    src: recomendado,
    alt: "Chuletón con hueso sobre una tabla de madera, con tomates asados, patatas y romero",
  },
};
