import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { AppShell } from "@/components/AppShell";
import { PwaSetup } from "@/components/PwaSetup";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isSupportedLocale } from "@/i18n/languages";

export const metadata: Metadata = {
  title: "Ask Dad",
  description: "The dad you did not have, in your pocket. Simple help for everyday fix-it jobs.",
  applicationName: "Ask Dad",
  appleWebApp: { capable: true, title: "Ask Dad", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const saved = cookies().get(LOCALE_COOKIE)?.value;
  const locale = isSupportedLocale(saved) ? saved : DEFAULT_LOCALE;

  return (
    <html lang={locale}>
      <body>
        <Providers initialLocale={locale}>
          <AppShell>{children}</AppShell>
          <PwaSetup />
        </Providers>
      </body>
    </html>
  );
}
