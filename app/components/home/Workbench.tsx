"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "../../../i18n/routing";
import { tools } from "../../data/tools";
import CopyButton from "../ui/CopyButton";
import { detect } from "./detect";
import styles from "./home.module.css";

const SAMPLES = [
    { label: "JSON", value: '{"order":"A-1042","paid":true,"items":[{"sku":"KB-87","qty":1},{"sku":"MX-3","qty":2}],"total":214.5}' },
    { label: "JWT", value: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwicm9sZSI6ImFkbWluIiwiZXhwIjoxODkzNDU2MDAwfQ.c2FtcGxlLXNpZ25hdHVyZQ" },
    { label: "Timestamp", value: "1767225600" },
    { label: "Base64", value: "U21hbGwgdGFza3MuIEluc3RhbnQgYW5zd2Vycy4=" },
    { label: "URL", value: "https://shop.example.com/search?q=mechanical%20keyboard&sort=price&page=2" },
];

/** Tint object keys so structure is readable at a glance. Odd split segments are the captured keys. */
function Output({ text }: { text: string }) {
    return text.split(/("(?:\\.|[^"\\])*")(?=\s*:)/).map((part, i) =>
        i % 2 ? <span key={i} className={styles.key}>{part}</span> : part
    );
}

export default function Workbench() {
    const tTools = useTranslations("Tools");
    const [input, setInput] = useState(SAMPLES[0].value);
    const result = useMemo(() => detect(input), [input]);
    const tool = result && tools.find(({ id }) => id === result.toolId);

    return (
        <section className={styles.section} aria-labelledby="workbench-title">
            <div className={styles.wrap}>
                <h2 id="workbench-title" className={styles.title}>Paste something.<br />We&apos;ll work out what it is.</h2>
                <div className={styles.samples}>
                    <span>No data handy? Try</span>
                    {SAMPLES.map(({ label, value }) => (
                        <button key={label} type="button" aria-pressed={input === value} onClick={() => setInput(value)}>{label}</button>
                    ))}
                </div>

                <div className={styles.bench}>
                    <div className={styles.pane}>
                        <div className={styles.paneBar}>
                            <label htmlFor="workbench-input">Input</label>
                            {input && <button type="button" className={styles.clear} onClick={() => setInput("")}>Clear</button>}
                        </div>
                        <textarea
                            id="workbench-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            spellCheck={false}
                            autoComplete="off"
                            autoCapitalize="off"
                            placeholder="Paste JSON, a token, a timestamp, a URL, or any text"
                        />
                    </div>
                    <div className={styles.pane}>
                        <div className={styles.paneBar}>
                            <span aria-live="polite">
                                {result ? <strong key={result.kind} className={styles.kind} data-error={result.error}>{result.kind}</strong> : "Output"}
                            </span>
                            {result && !result.error && <CopyButton text={result.output} iconSize={15} className="group -my-2 hover:!bg-transparent" />}
                        </div>
                        <pre tabIndex={0} aria-label="Output" data-error={result?.error}>
                            {result ? <Output text={result.output} /> : <span className={styles.muted}>The result shows up here as you type.</span>}
                        </pre>
                        {tool && (
                            <Link href={`/tools/${tool.id}`} className={styles.openTool}>
                                Open {tTools(`${tool.id}.name`, { fallback: tool.name })} <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                        )}
                    </div>
                </div>
                <p className={styles.note}>This box runs in your browser. Nothing you paste here is sent anywhere.</p>
            </div>
        </section>
    );
}
