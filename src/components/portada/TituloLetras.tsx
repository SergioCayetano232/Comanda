import type { CSSProperties } from "react";

// El título aparece letra a letra (solo opacity y transform, en CSS). El
// lector de pantalla lee el texto entero de una vez: las letras sueltas están
// ocultas para él. Cada palabra va junta para que no se parta al saltar de línea.
export function TituloLetras({
  texto,
  className,
  translate,
}: {
  texto: string;
  className?: string;
  translate?: "yes" | "no";
}) {
  let n = 0;
  return (
    <h1 className={className} translate={translate}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {texto.split(" ").map((palabra, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...palabra].map((letra, j) => (
                <span
                  key={j}
                  className="letra inline-block"
                  style={{ "--i": n++ } as CSSProperties}
                >
                  {letra}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </h1>
  );
}
