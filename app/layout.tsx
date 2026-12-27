import type { Metadata } from "next";
import "./globals.css";
import { CustomProvider } from "../providers/CustomProvider";
import { Toaster } from "@/components/ui/sonner";
import { Outfit } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Coretex",
  description: "Second Brain",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${outfit.className} font-sans antialiased`}
        suppressHydrationWarning
      >
        <CustomProvider>{children}</CustomProvider>
        <Toaster />
      </body>
    </html>
  );
}
