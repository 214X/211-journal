'use client';

import { useState, type MouseEvent, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import styles from "./LanguageButton.module.css";

type LanguageButtonProps = {
    className?: string;
    children: ReactNode;   // the button's name
};

/* 5×8 letters, drawn as lines from their top left corner */
const LETTERS = {
    en: ["M5 0H0V8H5M0 4H4.25", "M0 8V0L5 8V0"],
    tr: ["M0 0H5M2.5 0V8", "M0 8V0H2.5a2.2 2.2 0 0 1 0 4.4H0M2.25 4.4L5 8"],
};

/* True from a click until the pointer leaves the button. Changing the language mounts the
   whole layout again, so this lives outside the component to survive it. */
let justSwitched = false;

export default function LanguageButton({ className, children }: LanguageButtonProps) {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    const [target, setTarget] = useState<"en" | "tr" | null>(null);
    // no animation right after a click: the letters would seem to go back to the old language
    const [still, setStill] = useState(() => justSwitched);

    const current = target ?? (locale === "tr" ? "tr" : "en");
    const other = current === "tr" ? "en" : "tr";

    // Stay on the same page, swap only the locale prefix (/en/contact -> /tr/contact)
    const toggleLocale = (event: MouseEvent) => {
        justSwitched = event.detail > 0;   // 0: clicked with the keyboard, no pointer to wait for
        setStill(true);
        setTarget(other);
        router.replace(pathname, { locale: other, scroll: false });
    };

    const allowAnimation = () => {
        justSwitched = false;
        setStill(false);
    };

    return (
        <button
            type="button"
            className={`${className ?? ""} ${still ? "" : styles.animated}`}
            onClick={toggleLocale}
            onPointerLeave={allowAnimation}
        >
            {/* the other language waits below the visible area */}
            <svg className={styles.icon} viewBox="0 4.8 24 14.4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {[0, 1].map((i) => (
                    <g key={i} transform={`translate(${4.3 + i * 10.4} 8)`}>
                        <path className={styles.current} d={LETTERS[current][i]} />
                        <path className={styles.other} d={LETTERS[other][i]} />
                    </g>
                ))}
            </svg>
            {children}
        </button>
    );
}
