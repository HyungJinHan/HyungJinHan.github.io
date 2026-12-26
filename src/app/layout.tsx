import type { Metadata, Viewport } from "next";
import { withBase } from "@/config/base-path";
import { HtmlDocument } from "./html-document";
import { features, site } from "@/config/site";
import { templateVerification } from "@/config/template";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const naverVerification = features.naverVerification || templateVerification;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.title,
  appleWebApp: { capable: true, title: site.title, statusBarStyle: "default" },
  authors: [{ name: site.author, url: site.authorUrl }],
  verification: { google: features.googleVerification || undefined, other: naverVerification ? { "naver-site-verification": naverVerification } : undefined },
  icons: {
    icon: [
      ...(site.hasOwnIcon ? [] : [{ url: withBase(`${site.favicons}/favicon.svg`), type: "image/svg+xml" }]),
      { url: withBase(`${site.favicons}/favicon-96x96.png`), sizes: "96x96", type: "image/png" },
    ],
    shortcut: withBase(`${site.favicons}/favicon.ico`),
    apple: { url: withBase(`${site.favicons}/apple-touch-icon.png`), sizes: "180x180" },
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
