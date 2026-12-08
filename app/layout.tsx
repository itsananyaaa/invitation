import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Hanken_Grotesk, Noto_Serif_Malayalam } from "next/font/google";
import { weddingConfig } from "@/config/wedding.config";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const notoMalayalam = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "600"],
  variable: "--font-malayalam",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${weddingConfig.couple.bride.display} & ${weddingConfig.couple.groom.display} — Guruvayur Kerala Wedding`,
  description: weddingConfig.couple.welcomeLine,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#310E17",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${hanken.variable} ${notoMalayalam.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#C49A45]/30 selection:text-[#310E17]">
        {children}
      </body>
    </html>
  );
}
