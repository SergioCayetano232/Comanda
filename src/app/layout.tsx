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
  title: "Taberna La Brasa · Pedidos online",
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
