import type { Metadata } from "next";
import { Pedido } from "@/components/Pedido";

export const metadata: Metadata = {
  title: "Tu pedido · Taberna La Brasa",
};

export default function CarritoPage() {
  return (
    <main
      id="contenido"
      className="mx-auto w-full max-w-2xl px-4 pt-8 pb-16"
    >
      <Pedido />
    </main>
  );
}
