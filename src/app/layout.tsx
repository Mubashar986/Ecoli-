import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AuthProvider } from "@/context/AuthContext";
import { EcoliProvider } from "@/context/EcoliContext";
import { EcoliAppStateProvider } from "@/context/EcoliAppStateContext";
import { AskEcoliDrawer } from "@/components/tutor/AskEcoliDrawer";
import { CommandPalette } from "@/components/CommandPalette";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: {
    default: "Ecoli — Interactive Science, Math & AI Learning",
    template: "%s · Ecoli",
  },
  description:
    "Master Physics, Chemistry, Biology, Math, and AI through interactive 3D simulations, visual courses, formula explorers, and a personal AI Tutor.",
  icons: {
    icon: "/ecoli-logo.jpg",
  },
  openGraph: {
    title: "Ecoli — Interactive Science, Math & AI Learning",
    description:
      "Turn tough STEM concepts into interactive 3D models, live graphs, and real intuition.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#09090b] text-stone-100 antialiased selection:bg-amber-400/25 selection:text-amber-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-amber-400 focus:text-stone-950 focus:text-xs focus:font-bold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <EcoliProvider>
                <EcoliAppStateProvider>
                  {children}
                  <AskEcoliDrawer />
                  <CommandPalette />
                  <AuthModal />
                </EcoliAppStateProvider>
              </EcoliProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
