import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import { ActivityBar } from "@/components/editor/activity-bar";
import { BottomNav } from "@/components/editor/bottom-nav";
import { Drawer } from "@/components/editor/drawer";
import { ShellProvider } from "@/components/editor/shell-context";
import { Sidebar } from "@/components/editor/sidebar";
import { StatusBar } from "@/components/editor/status-bar";
import { TitleBar } from "@/components/editor/title-bar";
import { SearchPanel } from "@/components/search/search-panel";
import { absoluteUrl, site } from "@/config/site";
import { getPosts } from "@/lib/posts";
import { getExplorer, getRecentUpdates } from "@/lib/posts/explorer";
import { getPopularTags } from "@/lib/posts/related";
import { preferenceScript } from "@/lib/preferences";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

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
  const folders = getExplorer();
  const recent = getRecentUpdates();
  const popularTags = getPopularTags(5).map(({ name }) => name);
  return (
    <html lang="ko-KR" className={mono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferenceScript }} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}`}
          crossOrigin="anonymous"
        />
        <link rel="alternate" type="application/atom+xml" title={site.title} href={absoluteUrl("/feed.xml")} />
      </head>
      <body>
        <ShellProvider>
          <TitleBar />
          <ActivityBar />
          <Sidebar folders={folders} recent={recent} />
          <div className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] transition-[padding] duration-200 lg:pt-title lg:pb-status lg:pl-[calc(3rem+var(--spacing-sidebar))] lg:explorer-closed:pl-12">
            {children}
          </div>
          <StatusBar postCount={getPosts().length} />
          <BottomNav />
          <SearchPanel popularTags={popularTags} />
          <Drawer folders={folders} recent={recent} />
        </ShellProvider>
      </body>
    </html>
  );
}
