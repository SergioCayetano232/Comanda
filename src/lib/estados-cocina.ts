// Compartido por el servidor y el tablero del navegador.

export type EstadoCocina = "pagado" | "en_preparacion" | "listo" | "entregado";

// Nombre que llevan los pedidos de las pruebas automáticas (e2e/). En el panel
// se marcan, para distinguirlos de los de los visitantes de la demo.
export const NOMBRE_PRUEBA = "Prueba automática";

export type PedidoCocina = {
  id: string;
  numero: string;
  prueba: boolean;
  estado: EstadoCocina;
  total: number;
  pagadoEn: string;
  lineas: { id: string; nombre: string; cantidad: number }[];
};

// El único paso siguiente de cada estado. La base de datos lo vuelve a
// comprobar con un trigger.
export const SIGUIENTE: Partial<Record<EstadoCocina, EstadoCocina>> = {
  pagado: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
};

export type ResultadoAvance =
  | { ok: true }
  | { ok: false; motivo: "sin_acceso" | "cambiado" | "no_valido" | "error" };
