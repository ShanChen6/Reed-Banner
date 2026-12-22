import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ImageRetry from "./ImageRetry";
import ScrollbarAutoHide from "./ScrollbarAutoHide";
import { TileDefs } from "./game/art/tiles";

const gameFont = localFont({
  src: "./fonts/NotoSerif-vi.woff2",
  variable: "--font-game",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cờ Lau",
  description: "Game ghép ba chiến đấu theo lượt thời Loạn 12 sứ quân.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${gameFont.variable} scroll-smooth`}>
      <body className="min-h-dvh antialiased">
        <TileDefs />
        <ImageRetry />
        <ScrollbarAutoHide />
        {children}
      </body>
    </html>
  );
}
