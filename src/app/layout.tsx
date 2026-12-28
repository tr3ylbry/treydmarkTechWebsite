import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StudioAnalytics } from "@/components/site/StudioAnalytics";
import { caseStudies } from "@/lib/case-studies";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Treydmark Tech | Modern Websites, Branding & SEO",
  description:
    "Treydmark Tech helps small and medium-sized businesses build sharper websites, a stronger brand, and a clean digital foundation that will turn visitors into customers.",
  metadataBase: new URL("https://www.treydmarktech.com"),
  openGraph: {
    title: "Treydmark Tech | Modern Websites, Branding & SEO",
    description:
      "Modern websites, brand refinement, SEO foundations, and digital systems for small and medium-sized businesses.",
    type: "website",
    locale: "en_US",
    siteName: "Treydmark Tech",
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon-v2.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const enabled = process.env.VERCEL_ENV === "production" && process.env.TREYDMARK_ANALYTICS === "enabled";
  const fixture = !process.env.VERCEL && process.env.NODE_ENV === "development" &&
    process.env.TREYDMARK_ANALYTICS === "fixture";
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#e8bca6" />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        {(enabled || fixture) && (
          <StudioAnalytics fixture={fixture} paths={[
            "/", "/projects", "/faq",
            "/services/website-redesign", "/services/inquiry-and-booking",
            ...caseStudies.map(study => study.href),
          ]} />
        )}
      </body>
    </html>
  );
}
