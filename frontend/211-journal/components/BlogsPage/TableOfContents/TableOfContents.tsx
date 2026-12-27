'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import { getContent, Locale } from "@/i18n/getContent";
import { useFullScreenMenu } from "../../Navbar/MobileMenu/useFullScreenMenu";

import tableOfContentsContent from "./tableOfContentsContent.json";
import styles from "./TableOfContents.module.css";

/* px from the top of the window: a heading above this line has been reached.
   A jump stops higher than this (--jump-room in the CSS), so the heading jumped to is always the current one. */
const READING_LINE = 120;

// the post's title stands in the list like a section of its own
const isTitle = (heading: HTMLElement) => heading.tagName === "H1";
const isSection = (heading: HTMLElement) => isTitle(heading) || heading.tagName === "H2";

/** Follows the reader through a post. Wide screens: a dash per heading on the right, which turn into the headings on hover.
    Narrow screens: a bar on top with the current heading and the progress, a tap opens the list over the whole screen.
    It reads the headings from the article with this id, so a post has nothing to list by hand. */
export default function TableOfContents({ articleId }: { articleId: string }) {
    const t = getContent(tableOfContentsContent, useLocale() as Locale);
    const [headings, setHeadings] = useState<HTMLElement[]>([]);
    const [current, setCurrent] = useState(0);   // the title, until the first heading is reached
    const [open, setOpen] = useState(false);

    const panelId = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const progressRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const article = document.getElementById(articleId);
        if (!article) return;
        const found = [...article.querySelectorAll<HTMLElement>("h1, h2, h3")];

        const follow = () => {
            const { top, height } = article.getBoundingClientRect();
            const page = document.documentElement;
            const atEnd = window.scrollY + window.innerHeight >= page.scrollHeight - 2;   // the last headings may never reach the line
            const reached = found.filter((heading) => heading.getBoundingClientRect().top <= READING_LINE).length;
            const progress = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));

            setCurrent(Math.max(0, (atEnd ? found.length : reached) - 1));
            // straight to the element: it changes on every frame of a scroll
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
        };

        // runs once at the start, and again when the article changes its height (a Foldable opens)
        const observer = new ResizeObserver(() => {
            setHeadings(found);
            follow();
        });
        observer.observe(article);
        window.addEventListener("scroll", follow, { passive: true });
        window.addEventListener("resize", follow);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", follow);
            window.removeEventListener("resize", follow);
        };
    }, [articleId]);

    useFullScreenMenu({ open, setOpen, panelRef, toggleRef });

    // the list opens at the heading being read
    const toggle = () => {
        const panel = panelRef.current;
        const place = panel?.querySelector<HTMLElement>("[aria-current]");
        if (!open && panel) panel.scrollTop = place ? place.offsetTop - panel.clientHeight / 2 : 0;
        setOpen(!open);
    };

    const jump = (heading: HTMLElement) => {
        setOpen(false);
        // glides or not: globals.css decides
        if (isTitle(heading)) window.scrollTo({ top: 0 });   // the title means the very top of the page
        else heading.scrollIntoView();
    };

    const heading = (index: number) => ({
        type: "button" as const,
        "aria-current": index === current ? ("location" as const) : undefined,
        onClick: () => jump(headings[index]),
    });

    return (
        <div className={styles.contents}>
            {headings.length > 0 && (
                <nav className={styles.side} aria-label={t.contents}>
                    <ol className={styles.rows} style={{ "--count": headings.length } as CSSProperties}>
                        {headings.map(({ textContent }, i) => (
                            <li key={i}>
                                <button {...heading(i)} className={styles.row} data-section={isSection(headings[i]) || undefined}>
                                    <span className={styles.name}>
                                        <span className={styles.dash} />
                                        <span className={styles.text}>{textContent}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </nav>
            )}

            <nav
                className={styles.bar}
                aria-label={t.contents}
                data-open={open || undefined}
                // tabbing out of the open list closes it, so the focus never goes behind it
                onBlur={(event) => {
                    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
                }}
            >
                <button
                    ref={toggleRef}
                    type="button"
                    className={styles.toggle}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={toggle}
                >
                    <span className={styles.place}>{(!open && headings[current]?.textContent) || t.contents}</span>
                    <span className={styles.arrow} aria-hidden="true"><span /><span /></span>
                </button>
                <span ref={progressRef} className={styles.progress} aria-hidden="true" />

                <span className={styles.curtain} aria-hidden="true" />
                <div ref={panelRef} id={panelId} className={styles.panel} inert={!open}>
                    <ol className={styles.list}>
                        {getSections(headings).map(({ index, parts }) => {
                            const reading = index === current || parts.includes(current);
                            return (
                                <li key={index} className={styles.section} data-reading={reading || undefined}>
                                    <button {...heading(index)}>{headings[index].textContent}</button>
                                    {parts.length > 0 && (
                                        <ol className={styles.parts}>
                                            {parts.map((part) => <li key={part}><button {...heading(part)}>{headings[part].textContent}</button></li>)}
                                        </ol>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </nav>
        </div>
    );
}

/** The places of the headings, each section with the smaller headings under it. */
function getSections(headings: HTMLElement[]) {
    const sections: { index: number; parts: number[] }[] = [];
    headings.forEach((heading, index) => {
        if (isSection(heading) || sections.length === 0) sections.push({ index, parts: [] });
        else sections[sections.length - 1].parts.push(index);
    });
    return sections;
}
