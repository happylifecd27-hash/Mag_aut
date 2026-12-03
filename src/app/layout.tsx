import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.NODE_ENV === "production" ? "https://autumn-mag.com" : "http://localhost:3000"),
  ),
  title: {
    default: "Autumn Glamour Magazine — Dubai & Paris",
    template: "%s — Autumn Glamour Magazine",
  },
  description:
    "An independent editorial voice across fashion, culture and the people shaping what comes next in Dubai and Paris.",
  applicationName: "Autumn Glamour Magazine",
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Autumn Glamour Magazine — Dubai & Paris",
    title: "Autumn Glamour Magazine — Dubai & Paris",
    description: "Fashion, culture and stories shaped between Dubai and Paris.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Autumn Glamour Magazine — Dubai & Paris",
    description: "Fashion, culture and stories shaped between Dubai and Paris.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
