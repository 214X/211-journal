'use client';

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { getContent, Locale } from "@/i18n/getContent";

import codeBlockContent from "./codeBlockContent.json";
import styles from "./CodeBlock.module.css";

/** Copies the code and says so for two seconds. */
export default function CopyButton({ code }: { code: string }) {
    const t = getContent(codeBlockContent, useLocale() as Locale);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
        } catch {
            // the browser refused: the label stays "Copy", so it never claims a copy that did not happen
        }
    }

    return (
        <button type="button" className={styles.copy} onClick={copy}>
            <span aria-live="polite">{copied ? t.copied : t.copy}</span>
        </button>
    );
}
