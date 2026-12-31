import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const anton = localFont({
  src: "../fonts/Anton-Regular.ttf",
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#0b0b0c" };

// Text que es veu en compartir l'enllaç (en castellà, a petició del propietari).
const DESCRIPTION = "Plataforma de estudio de Contabilidad 1, 2 y Estadística";

export const metadata: Metadata = {
  metadataBase: new URL("https://conta-1-plataforma-estudio.vercel.app"),
  title: {
    default: "Plataforma Garnier · Comptabilitat i Estadística",
    template: "%s · Plataforma Garnier",
  },
  applicationName: "Plataforma Garnier",
  description: DESCRIPTION,
  openGraph: {
    title: "Plataforma Garnier",
    description: DESCRIPTION,
    siteName: "Plataforma Garnier",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Plataforma Garnier", description: DESCRIPTION },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca" className={`${anton.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
