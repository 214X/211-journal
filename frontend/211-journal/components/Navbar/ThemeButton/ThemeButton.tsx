'use client';

import type { MouseEvent, ReactNode } from "react";
import { useTheme } from "next-themes";
import { revealTheme } from "./revealTheme";
import styles from "./ThemeButton.module.css";

type ThemeButtonProps = {
    className?: string;
    children: ReactNode;   // the button's name
};

export default function ThemeButton({ className, children }: ThemeButtonProps) {
    const { resolvedTheme, setTheme } = useTheme();

    const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
        const theme = resolvedTheme === "dark" ? "light" : "dark";
        revealTheme(event.currentTarget, theme, () => setTheme(theme));
    };

    return (
        <button type="button" className={className} onClick={toggleTheme}>
            {/* one drawing for both themes: the sun's rays fold away while the disc grows
                and a second circle bites a crescent out of it */}
            <svg className={styles.icon} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                <mask id="theme-button-crescent">
                    <rect width="32" height="32" fill="#fff" />
                    <circle className={styles.bite} cx="28" cy="8" r="10" fill="#000" />
                </mask>
                <circle className={styles.disc} cx="16" cy="16" r="8.5" mask="url(#theme-button-crescent)" />
                <g className={styles.rays}>
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                        <circle key={angle} cx="16" cy="3.2" r="2.3" transform={`rotate(${angle} 16 16)`} />
                    ))}
                </g>
            </svg>
            {children}
        </button>
    );
}
