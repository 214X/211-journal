'use client';

import { getContent, Locale } from "@/i18n/getContent";
import { useOnScreen } from "../useOnScreen";

import capsuleSceneContent from "./capsuleSceneContent.json";
import styles from "./CapsuleScene.module.css";

/* Encapsulation as a cartoon. Left: data in the open, broken by every cursor that pokes it.
   Right: the same data in a capsule, reached only through the guard at the door and the helper inside.
   All the movement is in the CSS file; it runs only while the scene is on screen. */
export default function CapsuleScene({ locale }: { locale: Locale }) {
    const t = getContent(capsuleSceneContent, locale);
    const [sceneRef, onScreen] = useOnScreen<HTMLDivElement>();

    return (
        <div ref={sceneRef} className={styles.scene} data-playing={onScreen}>
            <div className={styles.pair}>
                <figure className={styles.open}>
                    <svg viewBox="17 40 186 190" role="img" aria-label={t.openAlt}>
                        <BrokenData />
                        <g transform="translate(136 161)"><Cursor className={styles.poke} /></g>
                        <g transform="translate(84 161) rotate(90)"><Cursor className={`${styles.poke} ${styles.second}`} /></g>
                        <g transform="translate(136 109) rotate(-90)"><Cursor className={`${styles.poke} ${styles.third}`} /></g>
                    </svg>
                    <figcaption>{t.open}</figcaption>
                </figure>

                <figure className={styles.closed}>
                    <svg viewBox="112 -5 488 282" role="img" aria-label={t.capsuleAlt}>
                        <Capsule />
                        <g transform="translate(445 135)"><g className={styles.joy}><HappyData /></g></g>
                        <g className={styles.helper}><g className={styles.step}><Helper /></g></g>

                        <g className={styles.giftCursor}><g transform="rotate(90)"><Cursor /></g></g>
                        <g className={styles.bombCursor}><g transform="rotate(90)"><Cursor /></g></g>
                        <g className={styles.gift}><Gift /></g>
                        <g className={styles.bomb}><Bomb /></g>
                        <Guard />
                        <g className={styles.lens}>
                            <path className={styles.line} strokeWidth="5" d="M8 8L19 19" />
                            <circle className={styles.glass} r="12" />
                        </g>
                        <path className={`${styles.line} ${styles.yes}`} strokeWidth="7" d="M187 26L199 38L223 12" />
                        <path className={`${styles.line} ${styles.no}`} strokeWidth="7" d="M188 26L214 52M214 26L188 52" />

                        <g transform="translate(330 66) rotate(225)"><Cursor className={styles.bounce} /></g>
                        <g transform="translate(340 204) rotate(45)"><Cursor className={`${styles.bounce} ${styles.second}`} /></g>
                        <g transform="translate(524 135) rotate(-45)"><Cursor className={`${styles.bounce} ${styles.third}`} /></g>
                    </svg>
                    <figcaption>{t.capsule}</figcaption>
                </figure>
            </div>
        </div>
    );
}

/* ----- the characters: each one is drawn around its own 0,0 ----- */

/** Code from the outside. Its tip is at 0,0. */
function Cursor({ className }: { className?: string }) {
    return <g className={className}><path className={styles.cursor} d="M0 0V30L8 23L14 36L20 33L14 21H25Z" /></g>;
}

function DataBody() {
    return (
        <>
            <path className={styles.data} d="M-36 4C-38-24-18-38 2-37C26-36 38-18 36 6C35 28 18 36-2 36C-22 36-35 26-36 4Z" />
            <path className={styles.gleam} d="M-22-14Q-17-25-7-27" />
        </>
    );
}

function Eye({ x, y, size, pupil }: { x: number; y: number; size: number; pupil: number }) {
    return (
        <>
            <circle className={styles.eye} cx={x} cy={y} r={size} />
            <circle className={styles.pupil} cx={x} cy={y + 1} r={pupil} />
        </>
    );
}

function HappyData() {
    return (
        <>
            <DataBody />
            <Eye x={-11} y={-3} size={8} pupil={3.6} />
            <Eye x={13} y={-3} size={8} pupil={3.6} />
            <path className={styles.line} strokeWidth="3.5" d="M-9 13Q2 24 13 13" />
        </>
    );
}

/** Three faces and three cracks; the CSS shows them one after another. */
function BrokenData() {
    return (
        <g transform="translate(110 135)">
            <g className={styles.wreck}>
                <DataBody />
                <path className={`${styles.line} ${styles.crack1}`} strokeWidth="3.5" d="M20-32L12-22L20-15" />
                <path className={`${styles.line} ${styles.crack2}`} strokeWidth="3.5" d="M-35 8L-25 13L-29 21L-19 27" />
                <path className={`${styles.line} ${styles.crack3}`} strokeWidth="3.5" d="M-8-36L-3-26L-11-19M35 12L25 14L27 23L18 30" />

                <g className={styles.face1}>
                    <Eye x={-11} y={-2} size={9} pupil={2.6} />
                    <Eye x={13} y={-2} size={9} pupil={2.6} />
                    <path className={styles.line} strokeWidth="3.5" d="M-22-13L-8-18M24-13L10-18M-9 20Q-4 13 1 18T12 18" />
                </g>
                <g className={styles.face2}>
                    <Eye x={-11} y={-3} size={11} pupil={2.4} />
                    <path className={styles.line} strokeWidth="3.5" d="M6-8L18-3L6 2" />
                    <path className={styles.mouth} d="M-9 21Q1 9 12 21Z" />
                </g>
                <g className={styles.face3}>
                    <path className={styles.line} strokeWidth="3.5" d="M-18-9L-6 3M-6-9L-18 3M7-9L19 3M19-9L7 3M-10 17H13" />
                    <path className={styles.tongue} d="M3 17V24Q7 29 11 24V17Z" />
                </g>
            </g>
            <path className={`${styles.data} ${styles.chip1}`} d="M-30 6l9-5 3 10z" />
            <path className={`${styles.data} ${styles.chip2}`} d="M28 8l9-3 1 10z" />
            <path className={`${styles.data} ${styles.chip3}`} d="M-22 20l10 0-4 9z" />
            <path className={`${styles.data} ${styles.chip4}`} d="M18-26l10 2-7 8z" />
        </g>
    );
}

function Capsule() {
    return (
        <g transform="translate(200 70)">
            <path className={styles.half} d="M160 0H65A65 65 0 0 0 65 130H160Z" />
            <path className={styles.paper} d="M160 0H255A65 65 0 0 1 255 130H160Z" />
            <rect className={styles.line} strokeWidth="5" width="320" height="130" rx="65" />
            <path className={styles.line} strokeWidth="4" strokeDasharray="1 10" d="M160 3V127" />
            <path className={styles.shine} d="M245 15Q284 18 299 46" />
        </g>
    );
}

/** The rules: checks everything that comes to the door. */
function Guard() {
    return (
        <g className={styles.guard}>
            <rect className={styles.ink} x="187" y="104" width="28" height="62" rx="9" />
            <g className={styles.guardEyes}>
                <circle className={styles.paper} cx="195" cy="121" r="4.5" />
                <circle className={styles.paper} cx="208" cy="121" r="4.5" />
            </g>
        </g>
    );
}

/** The functions inside: the only one who touches the data. */
function Helper() {
    return (
        <>
            <path className={styles.line} strokeWidth="4" d="M-7 14V22M7 14V22M-15-4L-22-14M15-4L22-14" />
            <circle className={styles.outlined} strokeWidth="4" r="17" />
            <circle className={styles.ink} cx="-5" cy="-3" r="2.6" />
            <circle className={styles.ink} cx="7" cy="-3" r="2.6" />
            <path className={styles.line} strokeWidth="3" d="M-4 6Q1 11 7 6" />
        </>
    );
}

function Gift() {
    return (
        <>
            <rect className={styles.outlined} strokeWidth="3.5" x="-17" y="-9" width="34" height="25" rx="3" />
            <rect className={styles.outlined} strokeWidth="3.5" x="-20" y="-15" width="40" height="10" rx="3" />
            <path className={styles.ribbon} strokeWidth="6" d="M0-15V15" />
            <path className={styles.ribbon} strokeWidth="4" d="M0-16C-4-28-17-27-13-19C-11-15-4-16 0-16C4-28 17-27 13-19C11-15 4-16 0-16" />
        </>
    );
}

function Bomb() {
    return (
        <>
            <circle className={styles.ink} cy="1" r="17" />
            <rect className={styles.ink} x="-6" y="-21" width="12" height="8" rx="2" />
            <path className={styles.line} strokeWidth="3" d="M0-21Q3-32 13-29" />
            <path className={styles.ribbon} strokeWidth="3" d="M13-36V-31M20-29H16M18-35L15-32M17-24L15-27" />
            <path className={styles.bombGleam} d="M-9-4Q-7-10-1-11" />
        </>
    );
}
