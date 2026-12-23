'use client';

import { useEffect, useId, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { getContent, Locale } from "@/i18n/getContent";
import { revealTheme } from "../ThemeButton/revealTheme";
import { MoonIcon, SunIcon } from "./icons";
import navbarContent from "../navbarContent.json";
import navbarStyles from "../Navbar.module.css";
import styles from "./MobileMenu.module.css";

type MobileMenuProps = {
    links: { name: "home" | "blogs" | "gallery" | "contact"; href: string; active: boolean; Icon: ComponentType }[];
};

/* ms; both match MobileMenu.module.css */
const CLOSE_TIME = 500;    // the closing .circle
const SWITCH_TIME = 760;   // the names of the old language leaving, until the last one has gone

const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

/* While the menu is open, the icons play their hover animations one after the other, again and again.
   Each has the length of its animation in Navbar.module.css (ms). */
const PLAY_ORDER = [
    { name: "home", time: 540 },
    { name: "blogs", time: 820 },
    { name: "gallery", time: 560 },
    { name: "contact", time: 740 },
] as const;
const FIRST_PLAY = 1300;   // once everything has arrived
const PLAY_GAP = 1200;     // from the end of one to the start of the next

/* Changing the language mounts the whole layout again. This lives outside the component,
   so the menu is still open afterwards. */
let keepOpen = false;

function setKeepOpen(value: boolean) {
    keepOpen = value;
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;   // its place in the entrance order

export default function MobileMenu({ links }: MobileMenuProps) {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const { resolvedTheme, setTheme } = useTheme();

    const [open, setOpen] = useState(() => keepOpen);
    // The link just tapped. The menu stays open until its page is there, so the old one never shows again
    const [target, setTarget] = useState<string | null>(null);
    const [shownPath, setShownPath] = useState(pathname);
    if (pathname !== shownPath) {
        setShownPath(pathname);
        setTarget(null);
        setOpen(false);
    }

    const [playing, setPlaying] = useState<string | null>(null);   // the icon whose turn it is
    // The menu changes its language at once, by itself; the page follows when the names have moved
    const [language, setLanguage] = useState(locale);
    const [oldLanguage, setOldLanguage] = useState<string | null>(null);   // its names are on their way out
    const t = getContent(navbarContent, language as Locale);

    const panelId = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setKeepOpen(false);
    }, []);

    // While open, the page behind does not scroll. Only the scrolling is blocked: with
    // "overflow: hidden" the page would shift where a scrollbar takes room.
    useEffect(() => {
        if (!open) return;

        const onMove = (event: WheelEvent | TouchEvent) => {
            const panel = panelRef.current;
            const panelScrolls = panel !== null && panel.scrollHeight > panel.clientHeight;   // on a very low screen
            const zooms = "touches" in event ? event.touches.length > 1 : event.ctrlKey;
            if (!panelScrolls && !zooms) event.preventDefault();
        };
        const onScrollKey = (event: KeyboardEvent) => {
            if (SCROLL_KEYS.includes(event.key)) event.preventDefault();
        };
        document.addEventListener("wheel", onMove, { passive: false });
        document.addEventListener("touchmove", onMove, { passive: false });
        document.addEventListener("keydown", onScrollKey);
        return () => {
            document.removeEventListener("wheel", onMove);
            document.removeEventListener("touchmove", onMove);
            document.removeEventListener("keydown", onScrollKey);
        };
    }, [open]);

    // while open: Esc closes, and so does a window wide enough for the navbar
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            toggleRef.current?.focus();
        };
        const wide = window.matchMedia("(min-width: 1150px)");
        const onWide = () => setOpen(false);

        document.addEventListener("keydown", onKeyDown);
        wide.addEventListener("change", onWide);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            wide.removeEventListener("change", onWide);
        };
    }, [open]);

    // they rest while a page is loading, so only its spinner moves
    useEffect(() => {
        if (!open || target) return;

        let turn = 0;
        const play = () => {
            const { name, time } = PLAY_ORDER[turn];
            turn = (turn + 1) % PLAY_ORDER.length;
            setPlaying(name);
            timer = setTimeout(rest, time);
        };
        const rest = () => {
            setPlaying(null);
            timer = setTimeout(play, PLAY_GAP);
        };
        let timer = setTimeout(play, FIRST_PLAY);

        return () => {
            clearTimeout(timer);
            setPlaying(null);
        };
    }, [open, target]);

    // One after the other: the menu closes into its button, then the new theme grows out of it
    const toggleTheme = () => {
        const toggle = toggleRef.current;
        if (!toggle) return;

        const theme = resolvedTheme === "dark" ? "light" : "dark";
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        setOpen(false);
        toggle.focus({ preventScroll: true });
        setTimeout(() => revealTheme(toggle, theme, () => setTheme(theme)), reducedMotion ? 0 : CLOSE_TIME);
    };

    const toggleLanguage = () => {
        setOldLanguage(language);
        setLanguage(language === "tr" ? "en" : "tr");
    };

    // Stay on the same page, swap only the locale prefix (/en/contact -> /tr/contact).
    // This mounts the layout again, so it waits for the animation. A second tap in the meantime cancels it.
    useEffect(() => {
        if (language === locale) return;

        setKeepOpen(open);
        const timer = setTimeout(
            () => router.replace(pathname, { locale: language, scroll: false }),
            open ? SWITCH_TIME : CLOSE_TIME,
        );
        return () => clearTimeout(timer);
    }, [language, locale, open, pathname, router]);

    return (
        <nav
            className={styles.menu}
            data-open={open || undefined}
            // tabbing out of the open menu closes it, so the focus never goes behind it
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
        >
            <button
                ref={toggleRef}
                type="button"
                className={styles.toggle}
                aria-label={open ? t.close : t.menu}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(!open)}
            >
                <span />
                <span />
            </button>

            <span className={styles.circle} aria-hidden="true" />

            <div ref={panelRef} id={panelId} className={styles.panel} inert={!open}>
                <p className={styles.logo}>211 <em>Journal</em></p>

                <ul className={styles.links}>
                    {links.map(({ name, href, active, Icon }, i) => (
                        <li key={href}>
                            <Link
                                href={href}
                                className={`${styles.link} ${playing === name ? navbarStyles.playing : ""}`}
                                style={step(i)}
                                aria-busy={target === href || undefined}
                                aria-current={(target ? target === href : active) ? "page" : undefined}
                                // only for a normal tap, not when it opens in a new tab
                                onNavigate={() => {
                                    if (href === pathname) setOpen(false);
                                    else setTarget(href);
                                }}
                            >
                                {oldLanguage && (
                                    <span key={oldLanguage} className={`${styles.row} ${styles.leaving}`} aria-hidden="true">
                                        <Icon />
                                        <span className={styles.name}>{getContent(navbarContent, oldLanguage as Locale)[name]}</span>
                                    </span>
                                )}
                                <span key={language} className={`${styles.row} ${oldLanguage ? styles.arriving : ""}`}>
                                    <Icon />
                                    <span className={styles.name}>
                                        {t[name]}
                                        {target === href && <span className={styles.spinner} aria-hidden="true" />}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className={styles.switches}>
                    {/* each switch is one button: a tap anywhere on it goes to the other option */}
                    <button type="button" className={styles.switch} aria-label={t.theme} onClick={toggleTheme}>
                        <span data-option="light"><SunIcon /></span>
                        <span data-option="dark"><MoonIcon /></span>
                    </button>

                    <button type="button" className={styles.switch} aria-label={t.language} onClick={toggleLanguage}>
                        <span data-chosen={language === "en" || undefined}>EN</span>
                        <span data-chosen={language === "tr" || undefined}>TR</span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
