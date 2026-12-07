"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { avanzar, salir } from "@/app/cocina/acciones";
import { NOMBRE_PRUEBA, type EstadoCocina, type PedidoCocina } from "@/lib/estados-cocina";
import { clienteNavegador } from "@/lib/supabase/navegador";

const COLUMNAS: {
  estado: EstadoCocina;
  titulo: string;
  accion: string;
  vacia: string;
}[] = [
  { estado: "pagado", titulo: "Nuevos", accion: "Empezar a preparar", vacia: "No hay pedidos nuevos." },
  { estado: "en_preparacion", titulo: "En preparación", accion: "Marcar como listo", vacia: "Nada en preparación." },
  { estado: "listo", titulo: "Listos para recoger", accion: "Entregado", vacia: "Nada esperando." },
];

const MENSAJES = {
  cambiado: "Otro dispositivo ya había cambiado ese pedido. La lista está actualizada.",
  no_valido: "Ese cambio no está permitido. La lista ya muestra el estado actual.",
  error: "No se ha podido guardar el cambio. Inténtalo de nuevo.",
} as const;

// Red de seguridad por si el canal falla sin avisar.
const RECARGA_MS = 60_000;
const DESTACADO_MS = 15_000;

const hora = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  hour: "2-digit",
  minute: "2-digit",
});

const boton =
  "rounded-full font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema";

// Dos notas cortas y suaves, generadas en el navegador (sin archivo de audio).
function pitido(ctx: AudioContext) {
  const t = ctx.currentTime;
  [880, 1175].forEach((frecuencia, i) => {
    const inicio = t + i * 0.18;
    const osc = ctx.createOscillator();
    const volumen = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frecuencia;
    volumen.gain.setValueAtTime(0.0001, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.2, inicio + 0.02);
    volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.16);
    osc.connect(volumen).connect(ctx.destination);
    osc.start(inicio);
    osc.stop(inicio + 0.17);
  });
}

type Props = { pedidos: PedidoCocina[]; email: string; hoy: string };

// Tablero de la cocina. Los pedidos llegan del servidor (leídos con RLS); el
// canal de Realtime solo avisa de que algo ha cambiado y entonces se vuelve a
// pedir la página al servidor.
export function Tablero({ pedidos, email, hoy }: Props) {
  const router = useRouter();
  const [conexion, setConexion] = useState<"conectando" | "conectado" | "sin_conexion">("conectando");
  const [sonido, setSonido] = useState(false);
  const refAudio = useRef<AudioContext | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [, iniciarTransicion] = useTransition();
  const refFoco = useRef<string | null>(null);

  // Detecta los pedidos que no estaban en la lista anterior (se compara al
  // recibir una lista nueva del servidor, durante el render).
  const [anteriores, setAnteriores] = useState(pedidos);
  const [destacados, setDestacados] = useState<string[]>([]);
  const [anuncio, setAnuncio] = useState("");
  const [llegadas, setLlegadas] = useState(0);
  if (pedidos !== anteriores) {
    const conocidos = new Set(anteriores.map((p) => p.id));
    const nuevos = pedidos.filter((p) => !conocidos.has(p.id));
    setAnteriores(pedidos);
    if (nuevos.length) {
      setDestacados((d) => [...d, ...nuevos.map((p) => p.id)]);
      setAnuncio(
        nuevos.length === 1
          ? `Nuevo pedido ${nuevos[0].numero}`
          : `${nuevos.length} pedidos nuevos`,
      );
      setLlegadas((n) => n + 1);
    }
  }

  // Canal privado «cocina». Solo lo puede escuchar el personal (política en
  // realtime.messages). Al reconectar se recarga todo, por si se perdió algo.
  useEffect(() => {
    const supabase = clienteNavegador();
    let activo = true;
    let huboCorte = false;
    let canal: RealtimeChannel | null = null;
    let espera: ReturnType<typeof setTimeout> | undefined;
    // Varios avisos seguidos se juntan en una sola recarga.
    const recargar = () => {
      clearTimeout(espera);
      espera = setTimeout(() => router.refresh(), 250);
    };

    supabase.realtime.setAuth().then(() => {
      if (!activo) return;
      canal = supabase
        .channel("cocina", { config: { private: true } })
        .on("broadcast", { event: "cambio_estado" }, recargar)
        .subscribe((estado: string) => {
          if (!activo) return;
          if (estado === "SUBSCRIBED") {
            setConexion("conectado");
            if (huboCorte) recargar();
            huboCorte = false;
          } else {
            setConexion("sin_conexion");
            huboCorte = true;
          }
        });
    });

    return () => {
      activo = false;
      clearTimeout(espera);
      if (canal) supabase.removeChannel(canal);
    };
  }, [router]);

  // Recarga periódica, al volver la red y al volver a la pestaña.
  useEffect(() => {
    const recargar = () => router.refresh();
    const alVolver = () => document.visibilityState === "visible" && recargar();
    const id = setInterval(recargar, RECARGA_MS);
    window.addEventListener("online", recargar);
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", recargar);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [router]);

  // Aviso de pedido nuevo: sonido (si está activado) y destacado durante un rato.
  useEffect(() => {
    if (llegadas === 0) return;
    if (sonido && refAudio.current) pitido(refAudio.current);
    const id = setTimeout(() => setDestacados([]), DESTACADO_MS);
    return () => clearTimeout(id);
    // Solo al llegar pedidos nuevos, no al cambiar el sonido.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [llegadas]);

  // Tras mover un pedido, el foco va al siguiente de la misma columna.
  useEffect(() => {
    const id = refFoco.current;
    if (!id) return;
    const destino = document.querySelector<HTMLElement>(`[data-foco="${id}"]`);
    if (destino) {
      destino.focus();
      refFoco.current = null;
    }
  }, [pedidos]);

  function cambiarSonido() {
    if (!sonido) {
      // El navegador solo deja sonar audio tras una pulsación: se prepara aquí.
      refAudio.current ??= new AudioContext();
      void refAudio.current.resume();
      pitido(refAudio.current);
    }
    setSonido(!sonido);
  }

  function avanzarPedido(pedido: PedidoCocina) {
    const columna = pedidos.filter((p) => p.estado === pedido.estado);
    const i = columna.findIndex((p) => p.id === pedido.id);
    refFoco.current = columna[i + 1]?.id ?? columna[i - 1]?.id ?? `columna-${pedido.estado}`;
    setOcupado(pedido.id);
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await avanzar(pedido.id, pedido.estado);
      if (!resultado.ok) {
        if (resultado.motivo === "sin_acceso") {
          router.push("/cocina/entrar");
          return;
        }
        setError(MENSAJES[resultado.motivo]);
      }
      router.refresh();
      setOcupado(null);
    });
  }

  const entregados = pedidos.filter((p) => p.estado === "entregado");

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-double border-filete pb-4">
        <div>
          <p translate="no" className="font-versalitas text-lg text-ambar">Taberna La Brasa</p>
          <h1 className="font-serif text-4xl font-medium">Cocina</h1>
          <p className="mt-1 text-avena first-letter:uppercase">{hoy}</p>
          <p className="mt-1 text-sm break-words text-avena">Has entrado como {email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="flex items-center gap-2 text-sm text-avena">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${conexion === "conectado" ? "bg-ambar" : "border border-avena"}`}
            />
            {conexion === "conectado"
              ? "En directo"
              : conexion === "conectando"
                ? "Conectando…"
                : "Sin conexión en directo"}
          </p>
          <button
            type="button"
            onClick={cambiarSonido}
            className={`${boton} h-12 border px-5 ${sonido ? "border-ambar bg-ambar text-madera" : "border-avena/70 hover:border-crema"}`}
          >
            {sonido ? "Quitar sonido" : "Activar sonido"}
          </button>
          <form action={salir}>
            <button
              type="submit"
              className={`${boton} h-12 border border-avena/70 px-5 hover:border-crema`}
            >
              Salir
            </button>
          </form>
        </div>
      </header>

      {conexion === "sin_conexion" && (
        <p className="mt-4 rounded-sm border border-ambar px-4 py-3">
          Se ha cortado la conexión en directo y estamos reintentando. Mientras
          tanto, la lista se actualiza cada minuto.
        </p>
      )}

      {/* El lector de pantalla anuncia los pedidos nuevos sin interrumpir */}
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>
      <p role="alert" className="mt-4 font-bold empty:hidden">
        {error}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-3 lg:gap-6">
        {COLUMNAS.map((col) => {
          const lista = pedidos.filter((p) => p.estado === col.estado);
          return (
            <section key={col.estado} aria-labelledby={`columna-${col.estado}`}>
              <h2
                id={`columna-${col.estado}`}
                data-foco={`columna-${col.estado}`}
                tabIndex={-1}
                className="flex items-baseline justify-between border-b border-filete pb-2 font-versalitas text-2xl font-medium text-ambar focus:outline-none"
              >
                {col.titulo}
                <span className="font-sans text-lg font-bold text-crema">{lista.length}</span>
              </h2>
              {lista.length === 0 ? (
                <p className="mt-4 text-avena">{col.vacia}</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {lista.map((p) => {
                    const nuevo = destacados.includes(p.id);
                    return (
                      <li
                        key={p.id}
                        className={`rounded-sm border bg-tabla p-4 ${nuevo ? "border-ambar" : "border-filete"}`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-xl font-bold tracking-wide">Nº&nbsp;{p.numero}</h3>
                          <span className="text-avena">
                            <span className="sr-only">Pagado a las </span>
                            {hora.format(new Date(p.pagadoEn))}
                          </span>
                        </div>
                        {nuevo && <p className="mt-1 text-sm font-bold text-ambar">Nuevo</p>}
                        {p.prueba && <p className="mt-1 text-sm text-avena">{NOMBRE_PRUEBA}</p>}
                        <ul className="mt-3 space-y-1 text-lg">
                          {p.lineas.map((l) => (
                            <li key={l.id}>
                              <span className="font-bold">{l.cantidad}&nbsp;×</span> {l.nombre}
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          data-foco={p.id}
                          aria-disabled={ocupado === p.id}
                          aria-label={
                            ocupado === p.id
                              ? `Guardando el pedido ${p.numero}…`
                              : `${col.accion}: pedido ${p.numero}`
                          }
                          onClick={() => ocupado !== p.id && avanzarPedido(p)}
                          className={`${boton} mt-4 h-14 w-full bg-ambar text-lg text-madera hover:bg-crema active:bg-avena aria-disabled:cursor-wait aria-disabled:opacity-70`}
                        >
                          {ocupado === p.id ? "Guardando…" : col.accion}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <details className="group mt-10 border-t border-filete pt-4">
        {/* Con flex el navegador quita el triángulo de <summary>: este lo sustituye */}
        <summary className="flex min-h-11 cursor-pointer items-center gap-3 font-versalitas text-2xl font-medium text-ambar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none"
          >
            <path d="M5 2.5 11 8l-6 5.5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          Entregados hoy ({entregados.length})
        </summary>
        {entregados.length > 0 && (
          <ul className="mt-2 divide-y divide-filete">
            {entregados.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-x-4 py-2 text-avena">
                <span className="font-bold text-crema">Nº&nbsp;{p.numero}</span>
                {p.prueba && <span>{NOMBRE_PRUEBA}</span>}
                <span>{hora.format(new Date(p.pagadoEn))}</span>
                <span>{p.lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(", ")}</span>
              </li>
            ))}
          </ul>
        )}
      </details>
    </>
  );
}
