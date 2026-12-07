import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/dm-sans";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HaRa Foods Ltd — Naturally Solar Dried Goodness",
    template: "%s · HaRa Foods",
  },
  description:
    "HaRa Foods Ltd turns fresh produce from farmers in Ghana's Savannah Region into nutritious, solar-dried foods — reducing post-harvest losses and creating opportunities for women and young people.",
  openGraph: {
    type: "website",
    siteName: "HaRa Foods Ltd",
    locale: "en_GH",
    images: [{ url: "/brand/og-default.jpg", width: 1200, height: 630, alt: "HaRa Foods Ltd — Naturally Solar Dried Goodness" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1F6B2A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
