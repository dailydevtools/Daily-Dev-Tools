import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "../../../i18n/routing";
import { tools, type ToolCategory } from "../../data/tools";
import { CHROME_EXTENSION_URL, REPO_URL, VSCODE_EXTENSION_URL } from "../../lib/links";
import RecentTools from "./RecentTools";
import styles from "./home.module.css";

const CATEGORIES: ToolCategory[] = ["Developer", "Design", "Content", "Security", "Math", "Utility", "Productivity"];

// Every tool that makes a network request with user input. Keep in sync when a tool gains or drops one.
const NETWORK_TOOLS = [
    { id: "curl-converter", sends: "Your cURL command", to: "our server, which converts it" },
    { id: "api-docs", sends: "Your cURL command and test requests", to: "our server, and the API you're testing" },
    { id: "qr-generator", sends: "The text in the code", to: "api.qrserver.com" },
    { id: "deep-link-tester", sends: "The link, to draw its QR code", to: "api.qrserver.com" },
    { id: "code-editor", sends: "Your code, only when you press Run", to: "emkc.org" },
    { id: "dns-lookup", sends: "The domain name", to: "Cloudflare DNS" },
    { id: "my-ip", sends: "Your IP address", to: "ipapi.co" },
    { id: "yt-thumbnail", sends: "The video ID", to: "YouTube" },
    { id: "speech-to-text", sends: "Your voice", to: "your browser's speech service" },
];

const FAQS = [
    { q: "Do I need an account?", a: "No. There is no sign-up on any tool. Open one and start typing." },
    { q: "Is anything paid?", a: "No. All of the tools are free, and there is no premium tier." },
    { q: "Can I run it myself?", a: "Yes. Clone the repository, run pnpm install, then pnpm dev. It is a Next.js app." },
    { q: "Can I add a tool?", a: "Yes. A tool is one entry in a list, one page and one component. The contributing guide in the repository covers the steps." },
];

export function ToolIndex() {
    const t = useTranslations("Homepage");
    const tTools = useTranslations("Tools");
    return (
        <section className={styles.section} aria-labelledby="index-title">
            <div className={styles.wrap}>
                <h2 id="index-title" className={`${styles.title} ${styles.indexTitle}`}>All {tools.length} tools, right here.</h2>
                <RecentTools />
                {CATEGORIES.map((category) => {
                    const items = tools.filter((tool) => tool.category === category);
                    return (
                        <div key={category} className={styles.category}>
                            <h3><Link href={`/tools?category=${category}`}>{t(`categories.${category}`)}</Link> <span>{items.length}</span></h3>
                            <div>
                                <ul>
                                    {items.map((tool) => <li key={tool.id}><Link href={`/tools/${tool.id}`}>{tTools(`${tool.id}.name`, { fallback: tool.name })}</Link></li>)}
                                </ul>
                                {items.length > 8 && <Link href={`/tools?category=${category}`} className={styles.more}>See all {items.length} <ArrowRight size={14} aria-hidden="true" /></Link>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export function PrivacyLedger() {
    const tTools = useTranslations("Tools");
    return (
        <section className={`${styles.section} ${styles.tinted}`} aria-labelledby="privacy-title">
            <div className={`${styles.wrap} ${styles.split}`}>
                <div>
                    <h2 id="privacy-title" className={styles.title}>{tools.length - NETWORK_TOOLS.length} tools never send your input anywhere.</h2>
                    <p className={styles.lead}>The other {NETWORK_TOOLS.length} need the network to do their job. Here is what each one sends, and who receives it.</p>
                    <p className={styles.lead}>You can check. Open your browser&apos;s network tab and use any tool.</p>
                </div>
                <dl className={styles.ledger}>
                    {NETWORK_TOOLS.map(({ id, sends, to }) => (
                        <div key={id}>
                            <dt><Link href={`/tools/${id}`}>{tTools(`${id}.name`, { fallback: tools.find((tool) => tool.id === id)?.name ?? id })}</Link></dt>
                            <dd>{sends} <span>to {to}</span></dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

export function Extensions() {
    return (
        <section className={styles.section} aria-labelledby="extensions-title">
            <div className={styles.wrap}>
                <h2 id="extensions-title" className={styles.title}>Closer to where you work.</h2>
                <div className={styles.extensions}>
                    <a href={CHROME_EXTENSION_URL} target="_blank" rel="noopener noreferrer">
                        <h3>Chrome side panel</h3>
                        <p>Fifteen everyday tools sit beside the page you&apos;re on, including JSON, JWT, regex and timestamps. The others open in a tab.</p>
                        <span>Add to Chrome <ArrowUpRight size={16} aria-hidden="true" /></span>
                    </a>
                    <a href={VSCODE_EXTENSION_URL} target="_blank" rel="noopener noreferrer">
                        <h3>VS Code panel</h3>
                        <p>Format JSON, decode JWTs and Base64, and generate UUIDs without leaving the editor. Right-click in any file to open it.</p>
                        <span>Install for VS Code <ArrowUpRight size={16} aria-hidden="true" /></span>
                    </a>
                </div>
            </div>
        </section>
    );
}

export function OpenSource() {
    return (
        <section className={`${styles.section} ${styles.ruled}`} aria-labelledby="oss-title">
            <div className={`${styles.wrap} ${styles.split}`}>
                <div>
                    <h2 id="oss-title" className={styles.title}>Free, and open source.</h2>
                    <p className={styles.lead}>MIT licensed. Read the code, fix something that bugs you, or add the tool you wish was here.</p>
                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={styles.textLink}>View on GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
                </div>
                <div className={styles.faq}>
                    {FAQS.map(({ q, a }) => (
                        <details key={q}>
                            <summary>{q}<Plus size={18} aria-hidden="true" /></summary>
                            <p>{a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Closing() {
    return (
        <section className={styles.closing} aria-labelledby="closing-title">
            <div className={styles.horizon} aria-hidden="true" />
            <h2 id="closing-title">Now, back to building.</h2>
            <Link href="/tools" className={styles.primary}>Explore all tools <ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
    );
}
