'use client';

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Track } from "@/lib/spotify";

import type homeHeroContent from "./homeHeroContent.json";
import { createDots, type Dots } from "./createDots";
import { HeadphonesIcon, CodeIcon, PageIcon } from "./icons";
import styles from "./HomeHero.module.css";

type HeroCoverProps = {
    t: (typeof homeHeroContent)["tr"];
    /** The last song played, or null when Spotify does not answer. */
    track: Track | null;
};

/** What the card shows for one word. */
type Piece = { kind: string; title: string; text: string; link?: string; href?: string; cover?: string };

const LONG_TITLE = 20;   // characters; longer titles are set smaller

// one icon per word in "words", in the same order; the dots draw the same three
const icons = [HeadphonesIcon, CodeIcon, PageIcon];

export default function HeroCover({ t, track }: HeroCoverProps) {
    const [at, setAt] = useState(0);   // which word it is the turn of

    const coverRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const dotsRef = useRef<Dots | null>(null);

    useEffect(() => {
        const cover = coverRef.current, title = titleRef.current, canvas = canvasRef.current, card = cardRef.current;
        if (!cover || !title || !canvas || !card) return;

        const dots = createDots({ canvas, title, card, area: cover, onTurn: setAt });
        dotsRef.current = dots;
        return () => dots.destroy();
    }, []);

    const pick = (i: number) => {
        setAt(i);
        dotsRef.current?.show(i);
    };

    const pieces: Piece[] = [
        track
            ? { kind: t.song.kind, title: track.title, text: track.artist, link: t.song.link, href: track.url, cover: track.coverUrl }
            : { kind: t.song.kind, title: t.song.missingTitle, text: t.song.missingText },
        t.project,
        { ...t.blog, href: "/blogs" },
    ];

    return (
        <section className={styles.hero}>
            <div ref={coverRef} className={styles.cover}>

                <p className={styles.owner}>{t.owner}</p>

                <h1 ref={titleRef} className={styles.title}><span>211</span> <em>Journal</em></h1>

                <div className={styles.stage}>
                    <canvas ref={canvasRef} className={styles.dots} aria-hidden="true"/>
                </div>

                <div className={styles.intro}>
                    <p className={styles.lead}>
                        {t.words.map((word, i) => (
                            <Fragment key={word}>
                                <span className={styles.keep}>
                                    <button type="button" className={styles.word} aria-pressed={i === at} onClick={() => pick(i)}>
                                        {word}
                                    </button>
                                    {i < t.words.length - 1 ? "," : "."}
                                </span>{" "}
                            </Fragment>
                        ))}
                        {t.leadRest}
                    </p>
                    <a href="#about" className={styles.primary}>
                        {t.primaryCta} <span className={styles.arrow}>→</span>
                    </a>
                    <p className={styles.ps}>
                        {t.psText} <Link href="/contact">{t.psLink} <span className={styles.arrow}>→</span></Link>
                    </p>
                </div>

                <div ref={cardRef} className={styles.card}>
                    {/* the turn waits while someone reads or points at the card */}
                    <div
                        className={styles.hold}
                        onPointerEnter={() => dotsRef.current?.wait(true)}
                        onPointerLeave={() => dotsRef.current?.wait(false)}
                        onFocus={() => dotsRef.current?.wait(true)}
                        onBlur={() => dotsRef.current?.wait(false)}
                    >
                        <PieceView key={at} piece={pieces[at]}/>
                    </div>
                    <div className={styles.switch} style={{ "--at": at } as React.CSSProperties}>
                        <span className={styles.tile}/>
                        {icons.map((Icon, i) => (
                            <button key={i} type="button" aria-label={pieces[i].kind} aria-pressed={i === at} onClick={() => pick(i)}>
                                <Icon/>
                            </button>
                        ))}
                    </div>
                </div>

                <div className={styles.foot}>
                    <a href="#about" className={styles.scroll}>{t.scroll} <span aria-hidden="true">↓</span></a>
                </div>

            </div>
        </section>
    );
}

function PieceView({ piece }: { piece: Piece }) {
    const { kind, title, text, link, href, cover } = piece;
    const className = [styles.piece, title.length > LONG_TITLE && styles.long, cover && styles.song].filter(Boolean).join(" ");

    const inside = (
        <>
            <span className={styles.kind}>{kind}</span>
            {cover && (
                <span className={styles.record}>
                    <span className={styles.disc}/>
                    <Image src={cover} alt="" width={80} height={80} loading="eager" className={styles.sleeve}/>
                </span>
            )}
            <span className={styles.name}>{title}</span>
            <span className={styles.text}>{text}</span>
            {link && <span className={styles.open}>{link} <span className={styles.arrow}>→</span></span>}
        </>
    );

    if (!href) return <div className={className}>{inside}</div>;
    // a path inside the site goes through Link so the visitor stays in their language
    if (href.startsWith("/")) return <Link href={href} className={className}>{inside}</Link>;
    return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{inside}</a>;
}
