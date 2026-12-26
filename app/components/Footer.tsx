import { Link } from "../../i18n/routing";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CHROME_EXTENSION_URL, REPO_URL, VSCODE_EXTENSION_URL } from "../lib/links";

const linkClass = "py-1.5 text-[var(--muted-text)] no-underline transition-colors hover:text-[var(--title-color)]";

export default function Footer() {
    const t = useTranslations('Footer');
    const columns = [
        [["/tools", t('allTools')], ["/blog", t('blog')], ["/about", t('about')]],
        [[CHROME_EXTENSION_URL, "Chrome Extension"], [VSCODE_EXTENSION_URL, "VS Code Extension"], [REPO_URL, "GitHub"]],
        [["/privacy", t('privacy')], ["/terms", t('terms')], ["https://buymeacoffee.com/sohanpaliyal", "Buy me a coffee"]],
    ];

    return (
        <footer className="relative z-10 border-t border-[var(--border-color)] bg-[var(--background)] px-6 py-14">
            <div className="mx-auto grid max-w-[1080px] gap-10 md:grid-cols-[2fr_3fr]">
                <div>
                    <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
                        <Image src="/project_logo.webp" alt="" width={36} height={36} />
                        <span className="font-semibold text-[var(--title-color)]">DailyDevTools</span>
                    </Link>
                    <p className="mt-4 text-sm text-[var(--muted-text)]">
                        {t('builtWith')}{' '}
                        <a href="https://sohanpaliyal.github.io" target="_blank" rel="noopener noreferrer" className="text-[var(--title-color)] underline underline-offset-4">Sohan Paliyal</a>
                    </p>
                    <p className="mt-2 text-sm text-[var(--muted-text)]">&copy; {new Date().getFullYear()} DailyDevTools</p>
                </div>
                <nav aria-label="Footer" className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3">
                    {columns.map((links) => (
                        <div key={links[0][0]} className="flex flex-col items-start">
                            {links.map(([href, label]) => href.startsWith("/")
                                ? <Link key={href} href={href} className={linkClass}>{label}</Link>
                                : <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{label}</a>)}
                        </div>
                    ))}
                </nav>
            </div>
        </footer>
    );
}
