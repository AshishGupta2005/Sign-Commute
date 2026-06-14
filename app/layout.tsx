import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/layout/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SignCommute — Indian Sign Language Translator",
    template: "%s · SignCommute",
  },
  description:
    "Real-time Indian Sign Language (ISL) to text and speech translation powered by AI, running entirely in your browser.",
  keywords: ["Indian Sign Language", "ISL", "sign language translator", "accessibility", "AI", "MediaPipe", "TensorFlow"],
  authors: [{ name: "SignCommute" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "SignCommute — Indian Sign Language Translator",
    description: "Real-time ISL to text and speech, running entirely in your browser.",
    siteName: "SignCommute",
  },
  twitter: { card: "summary_large_image", title: "SignCommute", description: "Real-time Indian Sign Language translator" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Load fonts via standard link — works at runtime on Vercel even if blocked at build time */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-surface-950 text-surface-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
