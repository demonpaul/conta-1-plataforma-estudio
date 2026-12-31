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

export const metadata: Metadata = {
  metadataBase: new URL("https://conta-1-plataforma-estudio.vercel.app"),
  title: {
    default: "Plataforma Garnier · Comptabilitat i Estadística",
    template: "%s · Plataforma Garnier",
  },
  applicationName: "Plataforma Garnier",
  description:
    "Pràctica, simulacres d'examen, teoria i vídeos de Comptabilitat I i II i Estadística I.",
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
