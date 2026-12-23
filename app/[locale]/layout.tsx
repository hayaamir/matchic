import type { Metadata, Viewport } from "next";
import { Frank_Ruhl_Libre, Heebo } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { Toaster } from "sonner";

import { routing } from "@/i18n/routing";
import "./../globals.css";

const heebo = Heebo({ variable: "--font-heebo", subsets: ["latin", "hebrew"] });
const frank = Frank_Ruhl_Libre({ variable: "--font-frank", subsets: ["latin", "hebrew"] });

export const metadata: Metadata = {
  title: { default: "Matchic | ניהול שידוכים לשדכניות", template: "%s | Matchic" },
  description: "כל המשודכים, ההצעות והבירורים של השדכנית במקום אחד, מסודר ופרטי.",
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const RootLayout = async ({ children, params }: Props) => {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} dir="rtl" className={`${heebo.variable} ${frank.variable}`}>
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
