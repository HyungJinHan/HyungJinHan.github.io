import type { Metadata, Viewport } from "next";
import { HtmlDocument } from "./html-document";
import { site } from "@/config/site";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.title,
  appleWebApp: { capable: true, title: site.title, statusBarStyle: "default" },
  authors: [{ name: site.author, url: site.links.github || undefined }],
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <HtmlDocument>{children}</HtmlDocument>;
}
