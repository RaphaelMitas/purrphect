import tokens from "@purrphect/ui/tokens";
import type { Viewport } from "next";
import { Nunito } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { REPO_URL, SUPPORT_EMAIL } from "./owner";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

export const themeViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: `hsl(${tokens.light.background})` },
    { media: "(prefers-color-scheme: dark)", color: `hsl(${tokens.dark.background})` },
  ],
};

export const NAV_LINK = "rounded-lg px-3 py-2 text-foreground/70 transition-colors hover:text-foreground";

export function SiteShell({
  header,
  footerNote,
  children,
}: {
  header?: ReactNode;
  footerNote: ReactNode;
  children: ReactNode;
}) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="flex min-h-dvh flex-col">
        {header}
        <main className="flex-1">{children}</main>
        <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-8 pb-10 text-foreground/70 text-sm sm:px-6">
          <p>{footerNote}</p>
          <nav aria-label="Footer" className="-mx-3 flex">
            <Link href="/privacy" className={NAV_LINK}>
              Privacy
            </Link>
            <Link href="/imprint" className={NAV_LINK}>
              Imprint
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={NAV_LINK}>
              Support
            </a>
            <a href={REPO_URL} className={NAV_LINK}>
              GitHub
            </a>
          </nav>
        </footer>
        <script defer src="/p.js" />
      </body>
    </html>
  );
}
