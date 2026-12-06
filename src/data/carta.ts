// Tipos de la carta y nombres de los alérgenos. Los platos y las categorías
// están en la base de datos (supabase/seed.sql) y se leen con obtenerCarta().

export type Categoria = {
  // Identificador legible ('brasa'): va en la URL del filtro.
  id: string;
  nombre: string;
};

// Los 14 alérgenos de declaración obligatoria (Reglamento UE 1169/2011).
// Tienen que coincidir con el tipo public.alergeno de la base de datos.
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
  categoria: string;
  // En céntimos, para que las sumas del carrito no arrastren errores de redondeo.
  precio: number;
  alergenos: Alergeno[];
};

export type Carta = {
  categorias: Categoria[];
  platos: Plato[];
};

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
