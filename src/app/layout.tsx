import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bella Moda — Vitrine Digital",
  description:
    "Confira os produtos da Bella Moda e faça seu pedido diretamente pelo WhatsApp.",
  icons: {
    icon: "/demo/bella-moda-logo.svg",
    apple: "/demo/bella-moda-logo.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#00827C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-dvh bg-surface-canvas text-ink-primary antialiased">
        {children}
      </body>
    </html>
  );
}
