const formato = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

// Recibe céntimos y devuelve, por ejemplo, «12,50 €».
export function formatearPrecio(centimos: number): string {
  return formato.format(centimos / 100);
}
