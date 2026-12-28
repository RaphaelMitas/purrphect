import { OWNER } from "@purrphect/web/owner";
import { SiteShell, themeViewport } from "@purrphect/web/site-shell";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

const title = "Purrphect";
const description = "Small, cute apps, all in one place.";

export const metadata: Metadata = {
  metadataBase: new URL("https://purrphect.com"),
  title: { default: title, template: "%s · Purrphect" },
  description,
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  openGraph: { title, description, url: "/", siteName: title, type: "website", images: "/pride-cat.png" },
  twitter: { card: "summary" },
};

export const viewport = themeViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell
      footerNote={
        <>
          <Link href="/" className="underline underline-offset-4">
            Purrphect
          </Link>{" "}
          is made by {OWNER.name}.
        </>
      }
    >
      {children}
    </SiteShell>
  );
}
