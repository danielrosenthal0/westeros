import type { Metadata, Viewport } from "next";
import { Analytics } from '@vercel/analytics/next';
import { Cinzel, EB_Garamond } from "next/font/google";
import "./globals.css";

const display = Cinzel({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "700"] });
const serif = EB_Garamond({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Where is Davos? — a reader's map",
  description: "Map of where each narrator is at your page in A Song of Ice and Fire.",
};

export const viewport: Viewport = { themeColor: "#a9bfbd" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} h-full antialiased`}>
      <body className="h-full font-serif"><Analytics></Analytics>{children}</body>
    </html>
  );
}
