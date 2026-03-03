import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amida — Prompt generator for AI agents",
  description:
    "Turn project management issues into structured prompts for Cursor, Claude, and other AI coding agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-zinc-50 text-zinc-900">
        <Header />
        {children}
      </body>
    </html>
  );
}
