export type Categoria =
  | "entrantes"
  | "brasa"
  | "bocadillos"
  | "postres"
  | "bebidas";

// Los 14 alérgenos de declaración obligatoria (Reglamento UE 1169/2011).
export type Alergeno =
  | "gluten"
  | "crustaceos"
  | "huevo"
  | "pescado"
  | "cacahuetes"
  | "soja"
  | "lacteos"
  | "frutos-de-cascara"
  | "apio"
  | "mostaza"
  | "sesamo"
  | "sulfitos"
  | "altramuces"
  | "moluscos";

export type Plato = {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  // En céntimos, para que las sumas del carrito no arrastren errores de redondeo.
  precio: number;
  alergenos: Alergeno[];
};

export const CATEGORIAS: { id: Categoria; nombre: string }[] = [
  { id: "entrantes", nombre: "Entrantes" },
  { id: "brasa", nombre: "Brasa" },
  { id: "bocadillos", nombre: "Bocadillos" },
  { id: "postres", nombre: "Postres" },
  { id: "bebidas", nombre: "Bebidas" },
];

export const NOMBRES_ALERGENOS: Record<Alergeno, string> = {
  gluten: "Gluten",
  crustaceos: "Crustáceos",
  huevo: "Huevo",
  pescado: "Pescado",
  cacahuetes: "Cacahuetes",
  soja: "Soja",
  lacteos: "Lácteos",
  "frutos-de-cascara": "Frutos de cáscara",
  apio: "Apio",
  mostaza: "Mostaza",
  sesamo: "Sésamo",
  sulfitos: "Sulfitos",
  altramuces: "Altramuces",
  moluscos: "Moluscos",
};

// \u00a0 es un espacio que no se parte: el número no queda separado de su unidad.
export const PLATOS: Plato[] = [
  // Entrantes
  {
    id: "croquetas-jamon",
    nombre: "Croquetas de jamón",
    descripcion: "Seis unidades, bechamel de leche fresca.",
    categoria: "entrantes",
    precio: 950,
    alergenos: ["gluten", "lacteos", "huevo"],
  },
  {
    id: "patatas-bravas",
    nombre: "Patatas bravas",
    descripcion: "Salsa brava de la casa y alioli.",
    categoria: "entrantes",
    precio: 650,
    alergenos: ["huevo"],
  },
  {
    id: "pimientos-padron",
    nombre: "Pimientos de Padrón",
    descripcion: "Fritos con sal en escamas.",
    categoria: "entrantes",
    precio: 700,
    alergenos: [],
  },
  {
    id: "provoleta",
    nombre: "Provoleta a la brasa",
    descripcion: "Con orégano y aceite de guindilla.",
    categoria: "entrantes",
    precio: 850,
    alergenos: ["lacteos"],
  },
  {
    id: "ensalada-tomate",
    nombre: "Tomate con ventresca",
    descripcion: "Tomate de temporada, ventresca de bonito y cebolleta.",
    categoria: "entrantes",
    precio: 1100,
    alergenos: ["pescado"],
  },

  // Brasa
  {
    id: "chuleton",
    nombre: "Chuletón de vaca",
    descripcion: "1\u00a0kg aprox., madurado 30 días. Para dos.",
    categoria: "brasa",
    precio: 4800,
    alergenos: [],
  },
  {
    id: "costillas-cerdo",
    nombre: "Costillas de cerdo a la brasa",
    descripcion: "Glaseadas con miel y mostaza. Con patatas fritas.",
    categoria: "brasa",
    precio: 1590,
    alergenos: ["mostaza"],
  },
  {
    id: "pollo-piezas",
    nombre: "Pollo a la brasa en piezas",
    descripcion: "Muslos y alitas adobados con pimentón y limón.",
    categoria: "brasa",
    precio: 1150,
    alergenos: [],
  },
  {
    id: "chorizo-criollo",
    nombre: "Chorizo criollo",
    descripcion: "Dos piezas con chimichurri.",
    categoria: "brasa",
    precio: 900,
    alergenos: ["sulfitos"],
  },
  {
    id: "pulpo-brasa",
    nombre: "Pulpo a la brasa",
    descripcion: "Tentáculo a la brasa con cachelos y pimentón de la Vera.",
    categoria: "brasa",
    precio: 1900,
    alergenos: ["moluscos"],
  },

  // Bocadillos
  {
    id: "bocadillo-calamares",
    nombre: "Bocadillo de calamares",
    descripcion: "Pan de barra crujiente y alioli.",
    categoria: "bocadillos",
    precio: 750,
    alergenos: ["gluten", "moluscos", "huevo"],
  },
  {
    id: "pepito-ternera",
    nombre: "Pepito de ternera",
    descripcion: "Filete a la brasa, pimiento verde y queso.",
    categoria: "bocadillos",
    precio: 890,
    alergenos: ["gluten", "lacteos"],
  },
  {
    id: "bocadillo-lomo",
    nombre: "Lomo con queso",
    descripcion: "Lomo adobado y queso manchego.",
    categoria: "bocadillos",
    precio: 800,
    alergenos: ["gluten", "lacteos"],
  },
  {
    id: "bocadillo-vegetal",
    nombre: "Vegetal a la brasa",
    descripcion: "Berenjena, calabacín, pimiento y romesco.",
    categoria: "bocadillos",
    precio: 750,
    alergenos: ["gluten", "frutos-de-cascara"],
  },

  // Postres
  {
    id: "tarta-queso",
    nombre: "Tarta de queso",
    descripcion: "Horneada, cremosa por dentro.",
    categoria: "postres",
    precio: 600,
    alergenos: ["lacteos", "huevo", "gluten"],
  },
  {
    id: "flan-casero",
    nombre: "Flan casero",
    descripcion: "Con nata montada.",
    categoria: "postres",
    precio: 450,
    alergenos: ["lacteos", "huevo"],
  },
  {
    id: "pina-brasa",
    nombre: "Piña a la brasa",
    descripcion: "Con helado de vainilla.",
    categoria: "postres",
    precio: 550,
    alergenos: ["lacteos"],
  },

  // Bebidas
  {
    id: "cana",
    nombre: "Caña",
    descripcion: "Cerveza de barril, 25\u00a0cl.",
    categoria: "bebidas",
    precio: 250,
    alergenos: ["gluten"],
  },
  {
    id: "vino-tinto",
    nombre: "Copa de vino tinto",
    descripcion: "Ribera del Duero, crianza.",
    categoria: "bebidas",
    precio: 400,
    alergenos: ["sulfitos"],
  },
  {
    id: "agua",
    nombre: "Agua mineral",
    descripcion: "Botella de 50\u00a0cl.",
    categoria: "bebidas",
    precio: 200,
    alergenos: [],
  },
  {
    id: "refresco",
    nombre: "Refresco",
    descripcion: "Cola, naranja o limón. 33\u00a0cl.",
    categoria: "bebidas",
    precio: 280,
    alergenos: [],
  },
];
