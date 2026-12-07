import { Ornamento } from "./Ornamento";

// Pie de las páginas públicas, como el final de una carta impresa. La taberna
// es inventada (proyecto de portafolio): horario, dirección y teléfono también.
const HORARIO = [
  { dias: "Martes a jueves", horas: "13:00–16:00 · 20:00–23:30" },
  { dias: "Viernes y sábado", horas: "13:00–16:30 · 20:00–00:30" },
  { dias: "Domingo", horas: "13:00–17:00" },
  { dias: "Lunes", horas: "Cerrado" },
];

const titulo = "font-versalitas text-xl font-medium text-ambar";

export function Pie({ className = "" }: { className?: string }) {
  return (
    <footer className={`mt-auto border-t-[3px] border-double border-filete bg-tabla/60 ${className}`}>
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 text-center">
        <p translate="no" className="font-versalitas text-3xl font-medium">
          Taberna La Brasa
        </p>
        <p className="mt-1 font-serif text-lg italic text-avena">
          Cocina de brasa y producto de temporada
        </p>
        <Ornamento className="mt-6" />

        <div className="mx-auto mt-8 grid max-w-4xl gap-10 sm:grid-cols-3 sm:gap-6">
          <section aria-labelledby="pie-horario">
            <h2 id="pie-horario" className={titulo}>
              Horario
            </h2>
            <dl className="mt-3 space-y-2">
              {HORARIO.map((h) => (
                <div key={h.dias}>
                  <dt className="text-avena">{h.dias}</dt>
                  <dd className="font-bold">{h.horas}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="pie-direccion">
            <h2 id="pie-direccion" className={titulo}>
              Dónde estamos
            </h2>
            <address className="mt-3 not-italic">
              Calle del Carbón, 12
              <br />
              Plaza de la Leña
              <br />
              Villabrasa
            </address>
            <p className="mt-3 text-avena">Recogida en la barra, junto a la entrada.</p>
          </section>

          <section aria-labelledby="pie-telefono">
            <h2 id="pie-telefono" className={titulo}>
              Teléfono
            </h2>
            <p className="mt-3 text-2xl font-bold tracking-wide">000 00 00 00</p>
            <p className="mt-3 text-avena">Para encargos y alergias, llámanos antes de pedir.</p>
          </section>
        </div>

        <p className="mt-12 border-t border-filete pt-6 text-sm text-avena">
          Restaurante ficticio · proyecto de portafolio. Los pagos son de prueba.
        </p>
      </div>
    </footer>
  );
}
