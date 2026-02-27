import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Providers } from "../providers/Providers";
import { Navbar } from "../components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SolarMart – Pakistan Solar Marketplace",
  description: "Find solar panels, inverters, and batteries from verified shops near you.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} font-sans bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 min-h-screen`}>
        <Providers>
          <Navbar />
          <div className="mx-auto max-w-7xl px-4 py-6">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
