import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const anton = localFont({
  src: "./fonts/anton.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const bebas = localFont({
  src: "./fonts/bebas-neue.woff2",
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
});

const inter = localFont({
  src: [
    { path: "./fonts/inter-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/inter-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/inter-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WELFIT GYM — Train Smarter. Live Stronger.",
  description:
    "Push your limits. Build strength. Transform your lifestyle with WELFIT GYM. Cinematic training spaces, elite coaching, and performance programming.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${bebas.variable} ${inter.variable}`}
    >
      <body className="bg-[#FEFAE0] font-sans text-[#1F241B] antialiased selection:bg-[#D4A373] selection:text-[#FEFAE0]">
        {children}
      </body>
    </html>
  );
}
