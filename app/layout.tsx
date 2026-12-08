import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: {
    default: "RizzlyAI · Respuestas para chats e Insta Stories",
    template: "%s · RizzlyAI",
  },
  description:
    "Sube una captura de tu chat o de una historia y recibe 3 respuestas originales con el tono que elijas. Gratis, sin registro y sin paywall.",
  applicationName: "RizzlyAI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Rizzly",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  keywords: [
    "respuestas para chats",
    "insta story",
    "ligue",
    "coquetear",
    "inteligencia artificial",
    "RizzlyAI",
  ],
  openGraph: {
    title: "RizzlyAI · Respuestas para chats e Insta Stories",
    description:
      "Sube una captura y recibe 3 respuestas con onda. Gratis y sin paywall.",
    type: "website",
    locale: "es_LA",
    siteName: "RizzlyAI",
  },
  twitter: {
    card: "summary",
    title: "RizzlyAI · Respuestas para chats e Insta Stories",
    description:
      "Sube una captura y recibe 3 respuestas con onda. Gratis y sin paywall.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#fbf8ff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="antialiased">
        <div className="app-bg" aria-hidden="true">
          <span className="app-blob app-blob--one" />
          <span className="app-blob app-blob--two" />
          <span className="app-blob app-blob--three" />
        </div>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
