import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "LineUp • Industrial Spare Parts Marketplace",
  description:
    "Discover and dispatch verified industrial spare parts across Nagpur's industrial network in minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen overflow-x-hidden bg-white font-sans text-[#111111] antialiased selection:bg-[#C7F34A] selection:text-[#111111]`}
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
