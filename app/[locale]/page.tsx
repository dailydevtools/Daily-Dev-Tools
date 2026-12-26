import OrbitHero from "../components/OrbitHero";
import WebsiteSchema from "../components/WebsiteSchema";
import Workbench from "../components/home/Workbench";
import { Closing, Extensions, OpenSource, PrivacyLedger, ToolIndex } from "../components/home/HomeSections";
import styles from "../components/home/home.module.css";
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ogImage, localizedUrl, hreflangAlternates } from '../lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Metadata' });

    const title = t('title'); // "DailyDevTools - Free Online Developer Tools"
    const description = t('description');
    const canonical = localizedUrl(locale);

    // Dynamic OG Image for Homepage
    const ogImageUrl = ogImage('home');

    return {
        title,
        description,
        alternates: {
            canonical: canonical,
            languages: hreflangAlternates(),
        },
        openGraph: {
            title,
            description,
            siteName: "DailyDevTools",
            url: canonical,
            locale: locale === 'en' ? 'en_US' : locale,
            type: 'website',
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: "DailyDevTools Homepage",
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImageUrl],
        },
    };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
    setRequestLocale((await params).locale);
    return (
        <div className={styles.home}>
            <WebsiteSchema />
            <OrbitHero />
            <Workbench />
            <ToolIndex />
            <PrivacyLedger />
            <Extensions />
            <OpenSource />
            <Closing />
        </div>
    );
}
