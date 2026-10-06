import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IntroLoader from "@/components/IntroLoader";
import { getSite } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSite();
  return {
    title: {
      default: `${s.name} · Handmade Crochet in ${s.city.split(",")[0].trim()}`,
      template: `%s · ${s.name}`,
    },
    description: s.description,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ink font-sans text-mist">
        {/* Pre-paint: skip the intro instantly for repeat visits &
            reduced-motion users, so it can never flash over the page. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("vs-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-vs-intro-off","")}}catch(e){}`,
          }}
        />
        <IntroLoader name={s.name} />
        <Header site={s} />
        <main className="flex-1">{children}</main>
        <Footer site={s} />
      </body>
    </html>
  );
}
