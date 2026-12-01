import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.NODE_ENV === "production" ? "https://autumn-mag.com" : "http://localhost:3000"),
  ),
  title: {
    default: "Autumn — Le magazine des temps présents",
    template: "%s — Autumn Magazine",
  },
  description:
    "Un regard libre sur la mode, la culture et celles et ceux qui les font vivre. Un magazine indépendant, fait avec intention à Paris.",
  applicationName: "Autumn Magazine",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Autumn Magazine",
    title: "Autumn — Le magazine des temps présents",
    description: "Un regard libre sur la mode, la culture et celles et ceux qui les font vivre.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Autumn — Le magazine des temps présents",
    description: "Un regard libre sur la mode, la culture et celles et ceux qui les font vivre.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
