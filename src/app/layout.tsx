import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vedic Astrology • Celestial Kundali & Kovil Tharisanam | வேத ஜோதிடம்",
  description:
    "Bilingual English & Tamil Vedic Astrology, South & North Indian Kundali, D9 Navamsha, Vimshottari Dasha, Marriage Age & Porutham, Rashi Kovil Tharisanam, Dwadasha Kiragangal, and Muhurta console.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-yellow-300 selection:text-blue-950">
        {children}
      </body>
    </html>
  );
}
