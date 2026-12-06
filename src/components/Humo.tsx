import type { CSSProperties } from "react";

// Volutas de humo: manchas con degradado radial (ya difuminadas, sin filtro
// blur, que es caro en el móvil) que suben, crecen y se desvanecen. Solo
// mueven transform y opacity.
const VOLUTAS = [
  { x: 30, y: 46, t: 34, d: 19, r: 0, deriva: 6 },
  { x: 52, y: 50, t: 42, d: 23, r: 7, deriva: -8 },
  { x: 66, y: 44, t: 30, d: 21, r: 13, deriva: 5 },
  { x: 42, y: 54, t: 38, d: 26, r: 17, deriva: -4 },
];

type Variables = CSSProperties & Record<`--${string}`, string>;

// Capa decorativa sobre la foto: el lector de pantalla la ignora.
export function Humo() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {VOLUTAS.map((v, i) => (
        <span
          key={i}
          className="humo absolute aspect-square rounded-full bg-[radial-gradient(closest-side,rgb(239_229_210/0.16),rgb(239_229_210/0.06)_55%,transparent)]"
          style={
            {
              left: `${v.x - v.t / 2}%`,
              top: `${v.y - v.t / 2}%`,
              width: `${v.t}%`,
              "--duracion": `${v.d}s`,
              "--retraso": `-${v.r}s`,
              "--deriva": `${v.deriva}%`,
            } as Variables
          }
        />
      ))}
    </div>
  );
}
