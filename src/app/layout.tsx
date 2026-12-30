import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Comptabilitat I · Plataforma d'estudi",
  description: "Pràctica d'assentaments i classificació de comptes per a Comptabilitat I.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
