import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { EcoliProvider } from "@/context/EcoliContext";
import { EcoliAppStateProvider } from "@/context/EcoliAppStateContext";
import { AskEcoliDrawer } from "@/components/tutor/AskEcoliDrawer";
import { CommandPalette } from "@/components/CommandPalette";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: "Ecoli — Learn Science & AI One Equation at a Time",
  description:
    "Interactive equation feed, drag-to-learn Voyage courses across Physics, Maths, Chemistry, and AI, plus an interactive Socratic Tutor.",
  icons: {
    icon: "/ecoli-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#09090b] text-stone-100 antialiased selection:bg-amber-400/25 selection:text-amber-100">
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
      </body>
    </html>
  );
}
