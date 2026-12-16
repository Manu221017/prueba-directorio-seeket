import type { Metadata } from "next";
import { Bebas_Neue, Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "SEEKET — Directorio de talento en marketing digital",
  description:
    "Descubrí freelancers y agencias de marketing digital en LATAM: explorá perfiles en un feed, filtrá por presupuesto, idioma, categoría y ubicación.",
  keywords: ["directorio", "freelancers", "agencias", "marketing digital", "LATAM", "SEEKET"],
  openGraph: {
    title: "SEEKET — Directorio de talento en marketing digital",
    description:
      "Feed de perfiles de freelancers y agencias de marketing digital en LATAM, con filtros por presupuesto, idioma, categoría y ubicación.",
    type: "website",
    locale: "es_LA",
    siteName: "SEEKET",
  },
  twitter: {
    card: "summary_large_image",
    title: "SEEKET — Directorio de talento en marketing digital",
    description:
      "Feed de perfiles de freelancers y agencias de marketing digital en LATAM, con filtros por presupuesto, idioma, categoría y ubicación.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${bebasNeue.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans" suppressHydrationWarning>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
