import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import "./globals.css";
import Chrome from "@/components/Chrome";
import SmoothScroll from "@/components/SmoothScroll";

const font = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });

export const metadata: Metadata = { title: "mise", description: "Wear Better. Live Bolder." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={font.variable}>
      <body>
        <SmoothScroll />
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}