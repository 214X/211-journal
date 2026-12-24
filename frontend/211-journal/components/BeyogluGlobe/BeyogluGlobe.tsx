'use client';

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { getContent, Locale } from "@/i18n/getContent";

import content from "./beyogluGlobeContent.json";
import { createGlobe, type Globe } from "./createGlobe";
import styles from "./BeyogluGlobe.module.css";

/* a magnifying glass with a plus or a minus in it */
function Magnifier({ plus = false }: { plus?: boolean }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7"/>
            <path d={plus ? "m15.6 15.6 5 5M7.5 10.5h6M10.5 7.5v6" : "m15.6 15.6 5 5M7.5 10.5h6"}/>
        </svg>
    );
}

/* A line-drawn globe that turns on its own. The line under it flies to Turkey, Istanbul and Beyoğlu. */
export default function BeyogluGlobe() {
    const t = getContent(content, useLocale() as Locale);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [globe, setGlobe] = useState<Globe | null>(null);
    const [stop, setStop] = useState(0);   // index in t.stops

    // the maps are only downloaded once the reader gets near, and nothing is drawn while off screen
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let created: Globe | null = null;
        let loading = false;
        let visible = false;
        let gone = false;

        const observer = new IntersectionObserver(async ([entry]) => {
            visible = entry.isIntersecting;
            created?.run(visible);
            if (!visible || loading) return;

            loading = true;
            const [world, turkey, istanbul, beyoglu] = await Promise.all([
                import("./world.json"),
                import("./turkey.json"),
                import("./istanbul.json"),
                import("./beyoglu.json"),
            ]);
            if (gone) return;
            created = createGlobe(canvas, {
                world: world.default,
                turkey: turkey.default,
                istanbul: istanbul.default,
                beyoglu: beyoglu.default,
            }, t.labels);
            created.run(visible);
            setGlobe(created);
        }, { rootMargin: "300px" });
        observer.observe(canvas);

        return () => {
            gone = true;
            observer.disconnect();
            created?.destroy();
        };
    }, [t]);

    useEffect(() => globe?.go(stop), [globe, stop]);

    const last = t.stops.length - 1;

    return (
        <figure className={styles.globe}>
            {/* a handwritten note, with an arrow drawn down to the globe */}
            <p className={styles.note}>
                {t.note}
                <svg viewBox="0 0 48 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 7c17-4 35 5 36 20 .8 12-10 20-27 23"/>
                    <path d="M23 40c-4 4-7 7-11 10 5 1 10 2 15 4"/>
                </svg>
            </p>
            <div className={styles.map}>
                <canvas
                    ref={canvasRef}
                    className={styles.canvas}
                    data-still={stop > 0 || undefined}
                    role="img"
                    aria-label={t.alts[stop]}
                />
                {/* Istanbul's and Beyoğlu's lines come from OpenStreetMap, whose license asks for this */}
                {stop >= 2 && (
                    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className={styles.source}>
                        © OpenStreetMap
                    </a>
                )}
            </div>
            {/* the stops on a line, red up to where we are; the buttons beside it go one stop at a time.
                aria-disabled, not disabled: the button keeps the keyboard focus at the first and last stop */}
            <figcaption className={styles.bar}>
                <button
                    type="button"
                    className={styles.step}
                    aria-label={t.zoomOut}
                    title={t.zoomOut}
                    aria-disabled={stop === 0}
                    onClick={() => setStop(Math.max(0, stop - 1))}
                >
                    <Magnifier/>
                </button>
                <ol className={styles.stops}>
                    {t.stops.map((name, i) => (
                        <li key={name} data-reached={i <= stop || undefined}>
                            <button
                                type="button"
                                className={styles.stop}
                                aria-current={i === stop ? "step" : undefined}
                                onClick={() => setStop(i)}
                            >
                                {name}
                            </button>
                        </li>
                    ))}
                </ol>
                <button
                    type="button"
                    className={styles.step}
                    aria-label={t.zoomIn}
                    title={t.zoomIn}
                    aria-disabled={stop === last}
                    onClick={() => setStop(Math.min(last, stop + 1))}
                >
                    <Magnifier plus/>
                </button>
            </figcaption>
        </figure>
    );
}
