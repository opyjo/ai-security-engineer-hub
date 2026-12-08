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
  title: "SentinelPath · Senior AI Security Engineer Hub",
  description:
    "A 26-week execution platform for experienced software engineers (Python, Next.js/JS, AWS, LLMs) transitioning into Senior AI Security Engineering roles in Canada and North America.",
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
