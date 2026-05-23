import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mittagsmenue Bestellung",
  description: "MVP fuer Mittagsmenue-Bestellungen mit Supabase und Next.js."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
