import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Player } from "@/components/player/Player";

import { MusicProvider } from "@/context/MusicContext";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata = {
  title: "Violet Music | Premium Music Platform",
  description: "Experience music in the next level with Violet Platinum aesthetic.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${spaceGrotesk.className} antialiased bg-background text-foreground overflow-hidden`}>
        <MusicProvider>
          <div className="flex h-screen w-full relative">
            <Sidebar />
            <main className="flex-1 overflow-y-auto pb-40 lg:pb-32 h-full lg:pl-72">
              {children}
            </main>
            <Player />
          </div>
          <Toaster position="top-center" richColors />
        </MusicProvider>
      </body>
    </html>
  );
}
