import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Senior AI Security Engineer Hub — Roadmap, Interactive Labs & Job Prep",
  description:
    "A complete 6-week transition platform for experienced software engineers (Python, JavaScript/Next.js, AWS, LLMs) moving into Senior AI Security Engineering roles in Canada and North America.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--fg)] font-sans selection:bg-[var(--accent-soft)] selection:text-[var(--accent-strong)]">
        {children}
      </body>
    </html>
  );
}
