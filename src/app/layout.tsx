import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Noto_Sans_KR } from "next/font/google";
import { absoluteUrl, site } from "@/config/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const sans = Noto_Sans_KR({ variable: "--font-noto-sans-kr", weight: "variable", preload: false });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.title,
  appleWebApp: { capable: true, title: site.title, statusBarStyle: "black-translucent" },
  authors: [{ name: site.author, url: site.links.github }],
  verification: { google: site.googleVerification },
  icons: {
    icon: [
      { url: `${site.favicons}/favicon-32x32.png`, sizes: "32x32", type: "image/png" },
      { url: `${site.favicons}/favicon-16x16.png`, sizes: "16x16", type: "image/png" },
    ],
    shortcut: `${site.favicons}/favicon.ico`,
    apple: { url: `${site.favicons}/apple-touch-icon.png`, sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eaeaeb" },
    { media: "(prefers-color-scheme: dark)", color: "#1e2227" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko-KR" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}`}
          crossOrigin="anonymous"
        />
        <link rel="alternate" type="application/atom+xml" title={site.title} href={absoluteUrl("/feed.xml")} />
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
