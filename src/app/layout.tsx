import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "நட்சத்திர வழி • Natchathira Vazhi | Jathagam, Porutham & Kovil Tharisanam",
  description:
    "Bilingual Tamil & English Vedic Astrology platform featuring verified Thirukanitha (Lahiri) Jathagam, 10 Marriage Porutham matching via Prokerala API, Daily Panchangam, AI விளக்கம், and Rashi Kovil Tharisanam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ta">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#fde6a6] selection:text-[#460b14]">
        {children}
      </body>
    </html>
  );
}
