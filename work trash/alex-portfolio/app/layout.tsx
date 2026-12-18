import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ScoresProvider } from "@/components/ScoresProvider";
import { UIProvider } from "@/components/UIProvider";
import ThemeCursor from "@/components/ThemeCursor";

export const metadata: Metadata = {
  title: "Alex Morgan – Developer & Gamer",
  description: "Full-stack engineer crafting high-performance interactive web experiments, creative tools, and playable browser games.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative min-h-screen overflow-x-hidden text-slate-800 antialiased selection:bg-purple-200 selection:text-indigo-900">
        <div aria-hidden className="pointer-events-none fixed left-10 top-12 -z-10 h-96 w-96 rounded-full bg-purple-300/40 blur-3xl" />
        <div aria-hidden className="pointer-events-none fixed right-16 top-96 -z-10 h-[500px] w-[500px] rounded-full bg-sky-200/50 blur-3xl" />
        <div aria-hidden className="pointer-events-none fixed bottom-20 left-1/3 -z-10 h-[450px] w-[450px] rounded-full bg-pink-200/40 blur-3xl" />
        <ScoresProvider>
          <UIProvider><ThemeCursor />{children}</UIProvider>
        </ScoresProvider>
      </body>
    </html>
  );
}
