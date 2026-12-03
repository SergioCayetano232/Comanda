import type { CSSProperties } from "react";

// Posiciones en % sobre la zona de la parrilla. Duraciones y retrasos
// distintos para que no brillen todas a la vez.
const ASCUAS = [
  { x: 28, y: 52, t: 12, d: 4.2, r: 0 },
  { x: 36, y: 60, t: 9, d: 5.6, r: 1.1 },
  { x: 44, y: 48, t: 14, d: 3.8, r: 2.3 },
  { x: 51, y: 58, t: 10, d: 5.1, r: 0.6 },
  { x: 57, y: 50, t: 16, d: 4.6, r: 3.0 },
  { x: 63, y: 62, t: 9, d: 6.0, r: 1.7 },
  { x: 70, y: 54, t: 12, d: 4.9, r: 2.6 },
  { x: 47, y: 66, t: 11, d: 5.4, r: 0.3 },
  { x: 76, y: 60, t: 9, d: 3.9, r: 1.4 },
];

const CHISPAS = [
  { x: 46, y: 56, d: 11, r: 1.5, deriva: 14 },
  { x: 58, y: 54, d: 13, r: 5.5, deriva: -10 },
  { x: 38, y: 60, d: 12, r: 8.8, deriva: 8 },
];

type Variables = CSSProperties & Record<`--${string}`, string>;

// Capa decorativa sobre la foto: el lector de pantalla la ignora.
export function Ascuas() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {ASCUAS.map((a, i) => (
        <span
          key={`a${i}`}
          className="ascua absolute rounded-full bg-ascua blur-[3px]"
          style={
            {
              left: `${a.x}%`,
              top: `${a.y}%`,
              width: a.t,
              height: a.t,
              boxShadow: `0 0 ${a.t * 2}px ${a.t / 2}px var(--color-ascua)`,
              "--duracion": `${a.d}s`,
              "--retraso": `${a.r}s`,
            } as Variables
          }
        />
      ))}
      {CHISPAS.map((c, i) => (
        <span
          key={`c${i}`}
          className="chispa absolute size-1 rounded-full bg-ambar"
          style={
            {
              left: `${c.x}%`,
              top: `${c.y}%`,
              boxShadow: "0 0 4px 1px var(--color-ascua)",
              "--duracion": `${c.d}s`,
              "--retraso": `${c.r}s`,
              "--deriva": `${c.deriva}px`,
            } as Variables
          }
        />
      ))}
    </div>
  );
}
