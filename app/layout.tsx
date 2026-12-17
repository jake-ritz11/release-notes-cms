import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Claude Code release notes · an independent CMS study",
  description: "Claude Code's public changelog, modeled and served from a headless CMS. Not affiliated with Anthropic.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <footer className="foot">
          An independent study by Jake Ritz, not affiliated with Anthropic. The notes are Anthropic&apos;s, from
          their public changelog.
        </footer>
      </body>
    </html>
  );
}
