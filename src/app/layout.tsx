import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Plataforma Garnier · Comptabilitat I", template: "%s · Plataforma Garnier" },
  applicationName: "Plataforma Garnier",
  description: "Pràctica d'assentaments i classificació de comptes per a Comptabilitat I.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
