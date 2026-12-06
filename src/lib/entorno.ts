import "server-only";

// Lee una variable de entorno del servidor; si falta, el error dice cuál.
export function leerVariable(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}.`);
  return valor;
}
