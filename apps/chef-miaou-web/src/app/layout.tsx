import { SUPPORT_EMAIL } from "@purrphect/web/owner";
import type { Metadata, Viewport } from "next";
import { Nunito, Sansita } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });
const sansita = Sansita({ subsets: ["latin"], weight: "900", variable: "--font-sansita" });

const title = "Chef Miaou: Idle Cat Cooking";
const description = "A French cat chef, one wheat field and a restaurant that wants to be the best in France.";

export const metadata: Metadata = {
  metadataBase: new URL("https://chef-miaou.purrphect.com"),
  title: { default: title, template: "%s · Chef Miaou" },
  description,
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  openGraph: { title, description, url: "/", siteName: "Chef Miaou", type: "website", images: "/share.jpg" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e04f3a", colorScheme: "light" };

const NAV_LINK = "rounded-lg px-3 py-2 underline-offset-4 hover:underline";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${sansita.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <div aria-hidden="true" className="awning" />
        <main className="flex flex-1 flex-col">{children}</main>
        <footer className="px-4 pt-8 pb-10 text-sm">
          <nav aria-label="Footer" className="flex flex-wrap justify-center">
            <Link href="/" className={NAV_LINK}>
              Chef Miaou
            </Link>
            <Link href="/support" className={NAV_LINK}>
              Support
            </Link>
            <Link href="/privacy" className={NAV_LINK}>
              Privacy
            </Link>
            <Link href="/imprint" className={NAV_LINK}>
              Imprint
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={NAV_LINK}>
              Email
            </a>
          </nav>
        </footer>
        <script defer src="/p.js" />
      </body>
    </html>
  );
}
