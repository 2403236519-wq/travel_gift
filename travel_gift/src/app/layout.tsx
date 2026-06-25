import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { ToastProvider } from "@/components/ui/Toast";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import "./globals.css";
import "@/assets/main.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "旅行盲盒 | Travel Gift",
  description: "输入预算、时间和心情，像拆礼物一样获得一份随机但合理的本地出行路线",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎁</text></svg>",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className={`${geistMono.variable} antialiased`}>
      <body className="min-h-screen text-foreground">
        <AnimatedBackground />
        <Providers>
          <ToastProvider>{children}</ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
