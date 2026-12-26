"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "../../../i18n/routing";
import { tools, type Tool } from "../../data/tools";
import styles from "./home.module.css";

export default function RecentTools() {
    const tTools = useTranslations("Tools");
    const [recents, setRecents] = useState<Tool[]>([]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            try {
                const saved = JSON.parse(localStorage.getItem("recent_tools") || "[]") as string[];
                setRecents(saved.map((id) => tools.find((tool) => tool.id === id)).filter((tool): tool is Tool => !!tool).slice(0, 5));
            } catch { /* corrupt storage: show nothing */ }
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    if (!recents.length) return null;
    return (
        <p className={styles.recents}>
            <span>You recently used</span>
            {recents.map((tool) => <Link key={tool.id} href={`/tools/${tool.id}`}>{tTools(`${tool.id}.name`, { fallback: tool.name })}</Link>)}
        </p>
    );
}
