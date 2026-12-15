import type { Metadata } from "next";
import localFont from "next/font/local";
import { Space_Grotesk } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import site from "@/config/site.json";
import "./globals.css";

// Font Awesome : la feuille de style est importée ci-dessus, on évite qu'il l'injecte une 2e fois
config.autoAddCss = false;

/** Titres : Disket Mono (police du groupe), servie depuis src/fonts */
const disket = localFont({
  src: [
    { path: "../fonts/DisketMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/DisketMono-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-disket",
  display: "swap",
});

/** Corps de texte : grotesque de la même famille d'esprit que les mono, mais très lisible */
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

// Favicons : src/app/favicon.ico, icon.png et apple-icon.png (détectés automatiquement par Next)
export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  applicationName: site.name,
  keywords: [site.name, "rock", "rock indé", "groupe de rock", "Lille", "Outatime", "concert"],
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: site.name,
    locale: "fr_FR",
    type: "website",
  },
  twitter: { card: "summary", title: site.title, description: site.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${disket.variable} ${grotesk.variable}`}>
      <body className="font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
