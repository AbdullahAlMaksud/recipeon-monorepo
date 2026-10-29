import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Recipeon — Make something delicious",
  description: "Select the ingredients you already have and discover simple, delicious recipe ideas with Recipeon.",
  applicationName: "Recipeon",
  keywords: ["Recipeon", "recipe app", "ingredient recipes", "meal ideas", "reduce food waste"],
  openGraph: {
    title: "Recipeon — Make something delicious",
    description: "Turn what you have into something delicious.",
    siteName: "Recipeon",
    type: "website",
    images: [{ url: "/images/recipeon-hero.webp", width: 1024, height: 1024, alt: "Recipeon recipe app" }],
  },
  icons: { icon: "/icons/leaf.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafaf9",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body className={inter.variable}>{children}</body></html>;
}
