import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import MotionProvider from "@/components/MotionProvider";
import ChatWidget from "@/components/ChatWidget";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Reynaldi Drajat — System Analyst & Business Analyst",
  description:
    "Visual portfolio of Reynaldi Drajat Ageng Perwira — Assistant Manager & Business Analyst delivering enterprise systems: LMS, HRIS, E-Procurement, property & asset management.",
  keywords: ["Reynaldi Drajat", "System Analyst", "Business Analyst", "Enterprise Systems", "Portfolio"],
  authors: [{ name: "Reynaldi Drajat Ageng Perwira" }],
  openGraph: {
    title: "Reynaldi Drajat — System Analyst & Business Analyst",
    description: "Enterprise systems, documented visually.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
  width: "device-width",
  initialScale: 1,
  // mobile-native: let the page paint under the notch so env(safe-area-inset-*)
  // values are real (used by .safe-x on the fixed header)
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:outline-2 focus:outline-offset-2 focus:outline-white"
        >
          Skip to content
        </a>
        <MotionProvider>
          <LanguageProvider>
            {children}
            <ChatWidget />
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
