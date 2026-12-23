import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Hebrew, Noto_Serif_Hebrew } from "next/font/google";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { Toaster } from "sonner";

import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/siteUrl";
import "./../globals.css";

const plex = IBM_Plex_Sans_Hebrew({ variable: "--font-plex", subsets: ["latin", "hebrew"], weight: ["300", "400", "500", "600"] });
const notoSerif = Noto_Serif_Hebrew({ variable: "--font-noto-serif", subsets: ["latin", "hebrew"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Matchic",
  openGraph: { siteName: "Matchic", locale: "he_IL", type: "website", images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "הזיווג משמיים. הסדר אצלך." }] },
  title: { default: "Matchic | ניהול שידוכים לשדכניות", template: "%s | Matchic" },
  description: "כל המשודכים, ההצעות והבירורים של השדכנית במקום אחד, מסודר ופרטי.",
  icons: { icon: "/favicon.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const RootLayout = async ({ children, params }: Props) => {
  // Every page is rendered per request, because its scripts carry a one-time security nonce.
  await connection();
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} dir="rtl" className={`${plex.variable} ${notoSerif.variable}`}>
      <body>
        <NextIntlClientProvider>
          {children}
          <Toaster position="top-center" offset={76} mobileOffset={72} dir="rtl" richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
