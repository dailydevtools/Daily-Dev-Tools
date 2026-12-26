import { getTranslations } from 'next-intl/server';
import { setRequestLocale } from 'next-intl/server';
import Client from './Client';
import { ogImage, localizedUrl } from '../../../lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);

    const t = await getTranslations({ locale, namespace: 'APIDocs' });
    const canonical = localizedUrl(locale, '/tools/api-docs');

    const ogImageUrl = ogImage('api-docs');

    const title = `${t('title')} - DailyDevTools`;
    const description = t('description');

    return {
        title,
        description,
        alternates: {
            canonical: canonical,
        },
        openGraph: {
            title,
            description,
            url: canonical,
            siteName: "DailyDevTools",
            locale: locale === 'en' ? 'en_US' : locale,
            type: 'website',
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: title,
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
    const { locale } = await params;
    setRequestLocale(locale);

    return <Client />;
}
