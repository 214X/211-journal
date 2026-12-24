import { LOGOS, type ContactKey } from "./logos";
import styles from "./ContactPage.module.css";

export function LogoIcon({ name, className }: { name: ContactKey; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" className={className} aria-hidden="true">
            <path d={LOGOS[name]} />
        </svg>
    );
}

/* ----- the copy icon: two sheets of dots, on a grid of 8 × 8 dots ----- */

type Place = [column: number, row: number];

const SHEET: Place[] = Array.from({ length: 25 }, (_, n) => [n % 5, Math.floor(n / 5)]);

// a check mark, two dots thick
const CHECK: Place[] = [3, 4, 5, 4, 3, 2, 1, 0].flatMap((row, column): Place[] => [[column, row + 1], [column, row + 2]]);

const at = ([column, row]: Place) => `translate(${column * 3 + 1.5}px, ${row * 3 + 1.5}px)`;

/** The front sheet slides off the one behind it on hover (ContactPage.module.css). When `done`,
    its dots fly into a check mark; there are more dots than places, so some share one. */
export function CopyDots({ done }: { done: boolean }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${styles.sheets} ${done ? styles.done : ""}`} aria-hidden="true">
            <g className={styles.back}>
                {SHEET.map((place, n) => <circle key={n} r="0.75" style={{ transform: at(place) }} />)}
            </g>
            <g className={styles.front}>
                {SHEET.map((place, n) => (
                    <circle key={n} r="1.25" style={{ transform: at(done ? CHECK[n % CHECK.length] : place), transitionDelay: `${n * 9}ms` }} />
                ))}
            </g>
        </svg>
    );
}
