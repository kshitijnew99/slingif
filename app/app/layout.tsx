import { ClerkProvider, GoogleOneTap } from "@clerk/nextjs";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { isAppLocale, LOCALE_META, type Locale } from "@/i18n/routing";
import { loadMessages } from "@/i18n/request";
import { AccountScope } from "@/components/AccountScope";
import { shadcn } from "@clerk/ui/themes";
import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "@/lib/site";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans, JetBrains_Mono, Bricolage_Grotesque, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const jakartaLocal = localFont({
  src: "../fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta-local",
  display: "swap",
  weight: "400 800",
});

const monoLocal = localFont({
  src: "../fonts/jetbrains-mono.woff2",
  variable: "--font-mono-local",
  display: "swap",
  weight: "400 700",
});

const bricolageLocal = localFont({
  src: "../fonts/bricolage-grotesque.woff2",
  variable: "--font-bricolage-local",
  display: "swap",
  weight: "500 800",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  icons: {
    icon: [{ url: brand.logo, type: "image/svg+xml" }],
    shortcut: brand.logo,
    apple: brand.logo,
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "find businesses without websites",
    "businesses without websites near me",
    "businesses near me without website",
    "how to find businesses without websites",
    "list of businesses without websites",
    "local businesses without websites",
    "business without website",
    "businesses without a website",
    "no website leads",
    "website leads finder",
    "web design leads",
    "local business leads",
    "small business lead generation",
    "how to get web design clients",
    "dentists without websites",
    "salons without websites",
    "clinics without websites",
    "spas without websites",
    "gyms without websites",
    "restaurants without websites",
    "cafes without websites",
    "lawyers without websites",
    "doctors without websites",
    "coaching institutes without websites",
    "dentist without website near me",
    "salon without website near me",
    "restaurant without website near me",
    "cafe without website near me",
    "gym without website near me",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: brand.heroImage, alt: `${brand.name}: ${brand.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [brand.heroImage],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let locale: Locale = "en";
  try {
    const detected = await getLocale();
    if (isAppLocale(detected)) locale = detected;
  } catch {
    locale = "en";
  }
  const messages = await loadMessages(locale);

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      className={`${jakartaLocal.variable} ${monoLocal.variable} ${bricolageLocal.variable} ${jakarta.variable} ${jetbrainsMono.variable} ${bricolage.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5P7RCZC2" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-background text-foreground font-sans"
        suppressHydrationWarning
      >
        <ClerkProvider appearance={{ theme: shadcn }}>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <GoogleOneTap fedCmSupport itpSupport signInForceRedirectUrl="/app" signUpForceRedirectUrl="/onboarding" />
            <AccountScope>{children}</AccountScope>
            <Toaster position="bottom-right" />
          </NextIntlClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
