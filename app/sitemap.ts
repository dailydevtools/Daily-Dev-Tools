import { MetadataRoute } from 'next';
import { tools } from './data/tools';
import { blogPosts } from './[locale]/blog/data';
import { routing } from '@/i18n/routing';
import { isIndexable } from './data/seo';
import { localizedUrl } from './lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
    const paths = ['', '/tools', '/about', '/privacy', '/terms', '/blog',
        ...tools.filter(tool => isIndexable(tool.id)).map(tool => `/tools/${tool.id}`),
        ...blogPosts.map(post => `/blog/${post.slug}`)];

    // Do not invent lastmod dates on each request/build. Add dates only when
    // actual content modification dates are maintained for the corresponding page.
    return paths.map(path => ({ url: localizedUrl(routing.defaultLocale, path) }));
}
