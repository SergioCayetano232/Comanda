import type { StaticImageData } from "next/image";
import agua from "../../public/fotos/agua.jpg";
import bravas from "../../public/fotos/bravas.jpg";
import cabeceraVertical from "../../public/fotos/cabecera-vertical.jpg";
import cabecera from "../../public/fotos/cabecera.jpg";
import calamares from "../../public/fotos/calamares.jpg";
import cana from "../../public/fotos/cana.jpg";
import chorizo from "../../public/fotos/chorizo.jpg";
import chuleton from "../../public/fotos/chuleton.jpg";
import costillas from "../../public/fotos/costillas.jpg";
import croquetas from "../../public/fotos/croquetas.jpg";
import flan from "../../public/fotos/flan.jpg";
import franjaBebidas from "../../public/fotos/franja-bebidas.jpg";
import franjaBocadillos from "../../public/fotos/franja-bocadillos.jpg";
import franjaBrasa from "../../public/fotos/franja-brasa.jpg";
import franjaEntrantes from "../../public/fotos/franja-entrantes.jpg";
import franjaPostres from "../../public/fotos/franja-postres.jpg";
import jamon from "../../public/fotos/jamon.jpg";
import pepito from "../../public/fotos/pepito.jpg";
import pimientos from "../../public/fotos/pimientos.jpg";
import pina from "../../public/fotos/pina.jpg";
import pollo from "../../public/fotos/pollo.jpg";
import provoleta from "../../public/fotos/provoleta.jpg";
import pulpo from "../../public/fotos/pulpo.jpg";
import recomendado from "../../public/fotos/recomendado.jpg";
import refresco from "../../public/fotos/refresco.jpg";
import tartaQueso from "../../public/fotos/tarta-queso.jpg";
import tomate from "../../public/fotos/tomate.jpg";
import vegetal from "../../public/fotos/vegetal.jpg";
import vino from "../../public/fotos/vino.jpg";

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
  "croquetas-jamon": {
    src: croquetas,
    alt: "Croquetas doradas con un cuenco de salsa",
  },
  "patatas-bravas": {
    src: bravas,
    alt: "Patatas bravas con salsa y guindilla en un cuenco azul",
  },
  "pimientos-padron": {
    src: pimientos,
    alt: "Pimientos de Padrón fritos con sal gruesa",
  },
  provoleta: {
    src: provoleta,
    alt: "Queso fundido en sartén de hierro con tomates cherry y pan",
  },
  "ensalada-tomate": {
    src: tomate,
    alt: "Tomate en rodajas con bonito, cebolla morada y guindillas",
  },
  "bocadillo-calamares": {
    src: calamares,
    alt: "Bocadillo de calamares con hojas verdes en la barra de un bar",
  },
  "pepito-ternera": {
    src: pepito,
    alt: "Bocadillo de carne en pan de barra sobre una tabla de madera",
  },
  "bocadillo-lomo": {
    src: jamon,
    alt: "Bocadillo de jamón en pan tostado con un vasito de tomate rallado",
  },
  "bocadillo-vegetal": {
    src: vegetal,
    alt: "Bocadillo de calabacín y tomate en pan tostado",
  },
  "tarta-queso": {
    src: tartaQueso,
    alt: "Porción de tarta de queso tostada con mermelada de frutos rojos",
  },
  "flan-casero": {
    src: flan,
    alt: "Flan con caramelo y una cuchara",
  },
  "pina-brasa": {
    src: pina,
    alt: "Rodajas de piña asada con nata y grosellas",
  },
  cana: {
    src: cana,
    alt: "Caña de cerveza con espuma sobre una barra de madera",
  },
  "vino-tinto": {
    src: vino,
    alt: "Copa de vino tinto sobre madera",
  },
  agua: {
    src: agua,
    alt: "Vaso de agua con hielo sobre una mesa de madera al sol",
  },
  refresco: {
    src: refresco,
    alt: "Vaso de refresco de cola con hielo",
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
