import { OWNER } from "@purrphect/web/owner";
import { SiteShell, themeViewport } from "@purrphect/web/site-shell";
import type { Metadata } from "next";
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
};

export const viewport = themeViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteShell footerNote={`Made by ${OWNER.name}.`}>{children}</SiteShell>;
}
