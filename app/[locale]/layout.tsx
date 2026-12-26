import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "../globals.css";

import { ThemeProvider } from "../components/ThemeProvider";
import { ConfirmDialogProvider } from "../components/ui/ConfirmDialog";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Script from "next/script";
import LayoutEssentials from "../components/LayoutEssentials";

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '../../i18n/routing';
import { localizedUrl } from '../lib/seo';

const inter = Inter({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-inter",
    display: "swap",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-space",
    display: "swap",
});

const siteUrl = "https://www.dailydev.tools";

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const messages = await getMessages({ locale }) as {
        Metadata?: { title?: string; description?: string };
    };

    const title = messages.Metadata?.title || "DailyDevTools - Free Online Developer Tools";
    const description = messages.Metadata?.description || "90+ free online tools for everyone. Formatters, converters, generators, and utilities. Fast, private, and no registration required.";

    return {
        metadataBase: new URL(siteUrl),
        verification: {
            google: "I5b5q3SGmPoIuGl7Spxoj9v_zETv0cstNlUcHm5GTMI",
        },
        title: {
            default: title,
            template: "%s | DailyDevTools",
        },
        description: description,
        keywords: [
            "developer tools",
            "online tools",
            "json formatter",
            "base64 encoder",
            "url encoder",
            "uuid generator",
            "hash generator",
            "regex tester",
            "free tools",
            "web tools",
            "coding tools",
        ],
        authors: [{ name: "Sohan Paliyal", url: "https://sohanpaliyal.github.io" }],
        creator: "Sohan Paliyal",
        publisher: "DailyDevTools",
        formatDetection: {
            email: false,
            address: false,
            telephone: false,
        },
        openGraph: {
            type: "website",
            locale: locale === 'en' ? 'en_US' : locale,
            url: localizedUrl(locale),
            siteName: "DailyDevTools",
            title: title,
            description: description,
            images: [
                {
                    url: "/og-image.webp",
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: title,
            description: description,
            images: ["/og-image.webp"],
            creator: "@sohanpaliyal",
        },
        robots: {
            // Only English is indexed; see app/data/seo.ts.
            index: locale === routing.defaultLocale,
            follow: true,
            googleBot: {
                index: locale === routing.defaultLocale,
                follow: true,
                "max-video-preview": -1,
                "max-image-preview": "large",
                "max-snippet": -1,
            },
        },
        category: "technology",
        icons: {
            icon: '/project_logo.webp',
            shortcut: '/project_logo.webp',
            apple: '/project_logo.webp',
        },
    };
}

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    ],
    width: "device-width",
    initialScale: 1,
};

export default async function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    // Ensure that the incoming `locale` is valid
    if (!(routing.locales as readonly string[]).includes(locale)) {
        notFound();
    }
    setRequestLocale(locale);

    // Providing all messages to the client
    // side is the easiest way to get started
    const messages = await getMessages();

    const gaId = process.env.NEXT_PUBLIC_GA_ID;

    return (
        <html lang={locale} suppressHydrationWarning={true}>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                    (function() {
                        const theme = localStorage.getItem('theme') || 'dark';
                        if (theme === 'dark') {
                            document.documentElement.classList.add('dark');
                        } else {
                            document.documentElement.classList.remove('dark');
                        }
                    })();
                `,
                    }}
                />
                <link rel="manifest" href="/manifest.json" />
                {gaId && <link rel="preconnect" href="https://www.googletagmanager.com" />}
                {gaId && <link rel="preconnect" href="https://www.google-analytics.com" />}
            </head>
            <body className={`${inter.variable} ${spaceGrotesk.variable} antialiased`} suppressHydrationWarning={true}>
                {gaId && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
                            strategy="lazyOnload"
                        />
                        <Script id="google-analytics" strategy="lazyOnload">
                            {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', { 'anonymize_ip': true });
              `}
                        </Script>
                    </>
                )}
                <NextIntlClientProvider messages={messages}>
                    <ThemeProvider>
                        <ConfirmDialogProvider>
                            <LayoutEssentials />
                            <Header />
                            <main id="main-content">
                                {children}
                            </main>
                            <Footer />
                        </ConfirmDialogProvider>
                    </ThemeProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
