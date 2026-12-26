import { getTranslations } from 'next-intl/server';
import { tools } from '../data/tools';
import { isIndexable, seoTitles } from '../data/seo';
import { routing } from '../../i18n/routing';
import { Metadata } from 'next';

const MAX_DESCRIPTION_LENGTH = 160;

export const siteUrl = 'https://www.dailydev.tools';

/**
 * Builds an absolute URL for a locale + path, respecting the 'as-needed' locale
 * prefix: the default locale ('en') is served without a prefix, so its URL has none.
 */
export function localizedUrl(locale: string, path: string = ''): string {
    const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
    return `${siteUrl}${prefix}${path}`;
}

/** Prebuilt social preview image, generated at build time by app/og/[file]/route.tsx. */
export function ogImage(id: string): string {
    return `${siteUrl}/og/${id}.png`;
}

export async function constructToolMetadata({
    params,
    toolId
}: {
    params: Promise<{ locale: string }>;
    toolId: string;
}): Promise<Metadata> {
    const { locale } = await params;

    // Fetch translations for the specific tool and common metadata
    const t = await getTranslations({ locale, namespace: 'Tools' });

    const tool = tools.find(tr => tr.id === toolId);

    // Get localized name and description
    // Fallback to tools.ts English data if translation key missing
    const name = t.has(`${toolId}.name`) ? t(`${toolId}.name`) : tool?.name || toolId;
    const rawDescription = t.has(`${toolId}.description`) ? t(`${toolId}.description`) : tool?.description || '';

    // Truncate description for SEO optimal length
    const description = rawDescription.length > MAX_DESCRIPTION_LENGTH
        ? rawDescription.substring(0, MAX_DESCRIPTION_LENGTH - 3) + '...'
        : rawDescription;

    // Google only indexes the English pages, so only they get search-specific titles.
    const isEnglish = locale === routing.defaultLocale;
    const title = `${(isEnglish && seoTitles[toolId]) || name} | DailyDevTools`;
    const canonical = localizedUrl(locale, `/tools/${toolId}`);

    // Construct Dynamic OG Image URL with parameters
    const ogImageUrl = ogImage(toolId);

    return {
        title: {
            absolute: title, // Force this exact title
            default: title,
            template: "%s | DailyDevTools"
        },
        description: description,
        ...(!isIndexable(toolId) && { robots: { index: false, follow: true } }),
        alternates: {
            canonical: canonical,
        },
        openGraph: {
            title: name,
            description: description,
            siteName: "DailyDevTools",
            url: canonical,
            locale: locale === 'en' ? 'en_US' : locale,
            type: 'website',
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: `${name} Preview`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: name,
            description: description,
            images: [ogImageUrl],
        },
    };
}
