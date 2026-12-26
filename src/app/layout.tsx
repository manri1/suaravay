import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Geist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SUARA VAY — Informasi, Inspirasi, dan Aspirasi",
    template: "%s | SUARA VAY",
  },
  description:
    "Portal berita, artikel, dokumentasi, dan agenda resmi organisasi SUARA VAY. Informasi, Inspirasi, dan Aspirasi.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "SUARA VAY",
    title: "SUARA VAY — Informasi, Inspirasi, dan Aspirasi",
    description:
      "Portal berita, artikel, dokumentasi, dan agenda resmi organisasi SUARA VAY.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn(inter.variable, plusJakartaSans.variable, "font-sans", geist.variable)}>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}