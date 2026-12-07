import type { Metadata, Viewport } from "next";
import { Alegreya, Alegreya_SC, Alegreya_Sans } from "next/font/google";
import "./globals.css";

const alegreya = Alegreya({
  variable: "--font-alegreya",
  subsets: ["latin"],
});

const alegreyaSC = Alegreya_SC({
  variable: "--font-alegreya-sc",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const alegreyaSans = Alegreya_Sans({
  variable: "--font-alegreya-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Taberna La Brasa: pedidos para recoger",
  description:
    "Carta de Taberna La Brasa: pide carnes a la brasa, bocadillos y postres para recoger.",
};

export const viewport: Viewport = {
  themeColor: "#1c130d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${alegreya.variable} ${alegreyaSC.variable} ${alegreyaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#contenido"
          className="sr-only rounded-full bg-ambar px-5 py-3 font-bold text-madera focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
