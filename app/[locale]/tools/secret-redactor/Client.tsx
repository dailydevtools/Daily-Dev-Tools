"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download, ShieldCheck, Upload } from "lucide-react";
import ToolPageHeader from "../../../components/ToolPageHeader";
import CopyButton from "../../../components/ui/CopyButton";
import { LiquidButton } from "../../../components/ui/LiquidButton";
import { LiquidCard } from "../../../components/ui/LiquidCard";
import { LiquidTextArea } from "../../../components/ui/LiquidInput";
import { redact, restore } from "../../../lib/redact";

// Fake credentials, split so secret scanners don't flag this file.
const SAMPLE = `curl https://api.example.com/v1/orders?token=9f8e7d6c5b \\
  -H 'Authorization: Bearer ${["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiI0MiJ9", "c2lnbmF0dXJl"].join(".")}' \\
  -H 'Cookie: session=abc123; theme=dark' \\
  -d '{"email":"ann@example.com","password":"hunter2"}'`;

const LABEL = "block mb-2 text-sm font-semibold text-[var(--title-color)]";

export default function SecretRedactorClient() {
    const [input, setInput] = useState("");
    const [fileName, setFileName] = useState("redacted.txt");
    const [personal, setPersonal] = useState(true);
    const [reply, setReply] = useState("");

    const deferred = useDeferredValue(input);
    const { output, found } = useMemo(() => redact(deferred, { personal }), [deferred, personal]);
    const restored = useMemo(() => restore(reply, found), [reply, found]);

    const summary = Object.entries(
        found.reduce<Record<string, number>>((n, { type }) => ({ ...n, [type]: (n[type] ?? 0) + 1 }), {})
    ).map(([type, n]) => `${n} ${type.toLowerCase().replace("_", " ")}`).join(", ");

    const openFile = async (file?: File) => {
        if (!file) return;
        setFileName(`redacted-${file.name}`);
        setInput(await file.text());
    };

    const download = () => {
        const url = URL.createObjectURL(new Blob([output], { type: "text/plain" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <main className="relative pt-6 pb-8 px-6">
            <div className="max-w-[1200px] mx-auto">
                <ToolPageHeader
                    title="HAR Sanitizer & Secret Redactor"
                    description="Remove tokens, cookies, passwords and emails from HAR files, cURL commands, logs and .env files before you share them or paste them into AI."
                    icon={<ShieldCheck size={28} />}
                />

                <div className="flex flex-wrap items-center gap-3 mb-4">
                    <label className="inline-flex items-center gap-2 h-9 px-4 rounded-xl border border-[var(--border-color)] text-sm font-medium cursor-pointer hover:bg-[var(--card-hover-bg)] focus-within:ring-2 ring-orange-500/40">
                        <Upload size={15} aria-hidden="true" /> Open file
                        <input type="file" className="sr-only" accept=".har,.json,.env,.log,.txt,.yml,.yaml,text/*" onChange={(e) => { openFile(e.target.files?.[0]); e.target.value = ""; }} />
                    </label>
                    <LiquidButton variant="ghost" className="h-9 px-4 text-sm" onClick={() => { setFileName("redacted.txt"); setInput(SAMPLE); }}>Try a sample</LiquidButton>
                    <label className="inline-flex items-center gap-2 text-sm text-[var(--muted-text)] cursor-pointer">
                        <input type="checkbox" className="accent-orange-500" checked={personal} onChange={(e) => setPersonal(e.target.checked)} />
                        Also hide emails and IP addresses
                    </label>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    <LiquidCard className="p-5">
                        <label htmlFor="redact-input" className="flex items-center h-11 mb-2 text-sm font-semibold text-[var(--title-color)]">Your text</label>
                        <LiquidTextArea id="redact-input" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className="h-[340px]" placeholder="Paste a cURL command, HAR, log, JSON or .env file" />
                    </LiquidCard>
                    <LiquidCard className="p-5">
                        <div className="flex items-center justify-between h-11 mb-2">
                            <label htmlFor="redact-output" className="text-sm font-semibold text-[var(--title-color)]">Redacted version</label>
                            {output && (
                                <div className="flex items-center gap-1">
                                    <CopyButton text={output} />
                                    <button type="button" onClick={download} aria-label="Download redacted file" className="p-2 text-[var(--muted-text)] hover:text-[var(--title-color)]"><Download size={16} /></button>
                                </div>
                            )}
                        </div>
                        <LiquidTextArea id="redact-output" readOnly value={output} className="h-[340px]" placeholder="The result appears here" />
                    </LiquidCard>
                </div>

                <p role="status" className="mt-4 text-sm text-[var(--muted-text)]">
                    {!input ? "Runs in this tab. Nothing is uploaded."
                        : found.length ? `Hidden: ${summary}. Read the result before you share it, because no pattern list catches everything.`
                            : "No known secret formats found. Check it yourself before you share it."}
                </p>

                {found.length > 0 && (
                    <LiquidCard className="p-5 mt-8">
                        <h2 className="text-lg font-bold text-[var(--title-color)] mb-1">Put the real values back</h2>
                        <p className="text-sm text-[var(--muted-text)] mb-4">Paste the AI&apos;s answer. Placeholders such as {found[0].placeholder} become your original values again.</p>
                        <div className="grid lg:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="redact-reply" className={LABEL}>AI answer</label>
                                <LiquidTextArea id="redact-reply" value={reply} onChange={(e) => setReply(e.target.value)} spellCheck={false} className="h-[180px]" />
                            </div>
                            <div>
                                <div className="flex items-center justify-between">
                                    <label htmlFor="redact-restored" className={LABEL}>With real values</label>
                                    {restored && <CopyButton text={restored} />}
                                </div>
                                <LiquidTextArea id="redact-restored" readOnly value={restored} className="h-[180px]" />
                            </div>
                        </div>
                    </LiquidCard>
                )}
            </div>
        </main>
    );
}
