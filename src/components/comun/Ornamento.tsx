// Adorno de imprenta entre secciones: dos filetes y un rombo con puntos.
export function Ornamento({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 12"
      className={`mx-auto h-3 w-28 text-filete ${className}`}
    >
      <path d="M0 6h44M76 6h44" stroke="currentColor" strokeWidth="1" />
      <path
        d="M60 1.5 64.5 6 60 10.5 55.5 6Z"
        fill="none"
        stroke="var(--color-ambar)"
        strokeWidth="1"
      />
      <circle cx="50" cy="6" r="1.2" fill="currentColor" />
      <circle cx="70" cy="6" r="1.2" fill="currentColor" />
    </svg>
  );
}
