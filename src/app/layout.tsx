import { Gamepad2, Grid2X2, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { Geist } from "next/font/google";
import { siteDescription, siteTitle, siteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: "%s | Japps" },
  description: siteDescription,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
      <body>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="wordmark" aria-label="Japps home">
              <span className="brand-icon">
                <Gamepad2 size={25} strokeWidth={2.6} />
              </span>
              japps<span className="wordmark-dot">.</span>
            </Link>
            <nav aria-label="Main navigation">
              <Link className="nav-link" href="/games">
                <Grid2X2 size={17} /> All games
              </Link>
            </nav>
            <span className="header-note">
              <Zap size={16} fill="currentColor" /> Play for free
            </span>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer page-width">
          <Link href="/" className="footer-brand">
            <Gamepad2 size={19} /> japps.
          </Link>
          <span>Made for the love of play.</span>
          <span>© {new Date().getFullYear()} Japps</span>
        </footer>
      </body>
    </html>
  );
}
