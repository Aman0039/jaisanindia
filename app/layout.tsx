import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader, Tiro_Devanagari_Marathi } from "next/font/google";
import "./globals.css";
import { PigmentProvider } from "@/components/site/pigment-provider";
import { Header } from "@/components/site/header";
import { BackToTop } from "@/components/site/back-to-top";
import { Footer } from "@/components/site/footer";
import { JsonLd } from "@/components/site/json-ld";
import { BrandDefs } from "@/components/brand/mark";
import { Toaster } from "@/components/ui/sonner";
import { isLive, site } from "@/content/site";
import { organizationsLd, websiteLd } from "@/lib/seo";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", axes: ["opsz"] });
// Used for one quotation and the current menu item, so it is fetched only when one of them is on screen.
const newsreaderItalic = Newsreader({ subsets: ["latin"], variable: "--font-newsreader-italic", display: "swap", axes: ["opsz"], style: ["italic"], preload: false });
const tiro = Tiro_Devanagari_Marathi({ subsets: ["devanagari"], weight: "400", variable: "--font-tiro", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Masterbatch and pigment manufacturer, India`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  robots: isLive ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f5f3ee" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${hanken.variable} ${newsreader.variable} ${newsreaderItalic.variable} ${tiro.variable}`}>
      <body>
        <a href="#main" className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-3 text-paper focus:translate-y-0">Skip to content</a>
        <JsonLd data={[organizationsLd(), websiteLd()]} />
        <BrandDefs />
        <PigmentProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <BackToTop />
          <Toaster position="bottom-center" />
        </PigmentProvider>
      </body>
    </html>
  );
}
