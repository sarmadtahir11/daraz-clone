
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ROOT_STYLES } from "@/constants";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daraz Clone",
  description: "A simple Daraz clone",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${ROOT_STYLES.html}`}
    >
      <body className={ROOT_STYLES.body}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
