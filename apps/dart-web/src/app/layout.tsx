import { Cat } from "@purrphect/web/cat";
import { REPO_URL } from "@purrphect/web/owner";
import { NAV_LINK, SiteShell, themeViewport } from "@purrphect/web/site-shell";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

const description = "A cute darts scorer for big groups. Up to 12 players, a cat that calls your checkout, and stats.";

export const metadata: Metadata = {
  metadataBase: new URL("https://dart.purrphect.com"),
  title: { default: "Dart Purrphect", template: "%s · Dart Purrphect" },
  description,
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  openGraph: { title: "Dart Purrphect", description, url: "/", siteName: "Dart Purrphect", type: "website" },
};

export const viewport = themeViewport;

function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2 rounded-lg font-extrabold text-lg">
        <Cat size={32} />
        Dart Purrphect
      </Link>
      <nav aria-label="Main" className="-mr-3 flex items-center text-sm">
        <Link href="/#features" className={`${NAV_LINK} hidden sm:block`}>
          Features
        </Link>
        <Link href="/#screenshots" className={`${NAV_LINK} hidden sm:block`}>
          Screenshots
        </Link>
        <a href={REPO_URL} className={NAV_LINK}>
          GitHub
        </a>
      </nav>
    </header>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell header={<Header />} footerNote="Dart Purrphect is open source under the MIT license.">
      {children}
    </SiteShell>
  );
}
