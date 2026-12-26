import { useTranslations } from 'next-intl';

import type { BlogPost } from '../data';

interface BlogPostContentProps {
    slug: string;
    blocks: BlogPost['blocks'];
}

export default function BlogPostContent({ slug, blocks }: BlogPostContentProps) {
    const t = useTranslations('BlogContent');

    return (
        <div className="text-lg leading-[1.8] text-[var(--foreground)]">
            {blocks.map((block, index) => {
                // Raw keeps inner HTML such as links
                const content = 'html' in block ? block.html : t.raw(`${slug}.${block.key}`);

                switch (block.type) {
                    case 'h2':
                        return (
                            <h2
                                key={index}
                                className="text-[28px] font-bold text-[var(--title-color)] mt-12 mb-6"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        );
                    case 'h3':
                        return (
                            <h3
                                key={index}
                                className="text-[22px] font-semibold text-[var(--title-color)] mt-8 mb-4"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        );
                    case 'p':
                        return (
                            <p
                                key={index}
                                className="mb-6 text-[var(--foreground)]"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        );
                    case 'ul':
                        // For lists, we expect the translation to be an array or string containing <li>
                        return (
                            <ul
                                key={index}
                                className="list-disc pl-6 mb-6 text-[var(--foreground)]"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        );
                    case 'pre':
                        return (
                            <pre key={index} className="bg-[var(--card-bg)] p-5 rounded-xl overflow-x-auto mb-8 border border-[var(--border-color)]">
                                <code className="bg-transparent p-0 text-[var(--foreground)] border-none">
                                    {content}
                                </code>
                            </pre>
                        );
                    default:
                        return null;
                }
            })}
        </div>
    );
}
