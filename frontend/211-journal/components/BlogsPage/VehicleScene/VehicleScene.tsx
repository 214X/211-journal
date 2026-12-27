'use client';

import type { CSSProperties, ReactNode } from "react";
import { getContent, Locale } from "@/i18n/getContent";
import { useOnScreen } from "../useOnScreen";

import vehicleSceneContent from "./vehicleSceneContent.json";
import styles from "./VehicleScene.module.css";

/* Inheritance as a cartoon. The base vehicle at the top sends its body down to three vehicles,
   each adds a part of its own, and a light added at the top is added to all of them.
   All the movement is in the CSS file; it runs only while the scene is on screen. */
export default function VehicleScene({ locale }: { locale: Locale }) {
    const t = getContent(vehicleSceneContent, locale);
    const [sceneRef, onScreen] = useOnScreen<HTMLElement>();

    const family = [
        { x: 120, name: t.car, part: <Cabin /> },
        { x: 340, name: t.truck, part: <CargoBox /> },
        { x: 560, name: t.fireTruck, part: <Ladder /> },
    ];

    return (
        <figure ref={sceneRef} className={styles.scene} data-playing={onScreen}>
            <svg viewBox="0 0 680 376" role="img" aria-label={t.alt}>
                <path className={styles.road} d="M340 128V228M120 236V170H560V236" />

                <text className={styles.name} x="340" y="26">{t.base}</text>
                <g transform="translate(340 78) scale(1.35)">
                    <g className={styles.press}>
                        <g className={styles.bob}>
                            <Body />
                            <Light lamp={styles.baseLamp} beam={styles.baseBeam} />
                        </g>
                    </g>
                </g>

                {family.map(({ x }) => (
                    <circle key={x} className={styles.signal} r="7" style={{ "--x": `${x}px` } as CSSProperties} />
                ))}

                {family.map(({ x, name, part }, index) => (
                    <g key={x}>
                        <Member x={x} delay={index * 0.45} part={part} />
                        <text className={styles.name} x={x} y="366">{name}</text>
                    </g>
                ))}
            </svg>

            <figcaption>
                <span className={styles.shared}>{t.shared}</span>
                <span className={styles.own}>{t.own}</span>
            </figcaption>
        </figure>
    );
}

/* ----- the drawings: each one is drawn around the 0,0 of its vehicle ----- */

/** A derived vehicle: the body comes down from the top, its own part drops onto it. */
function Member({ x, delay, part }: { x: number; delay: number; part: ReactNode }) {
    return (
        <g className={styles.ride} style={{ "--x": `${x}px`, "--delay": `${delay}s` } as CSSProperties}>
            <g className={styles.hop}>
                <g className={styles.bob}>
                    <g className={styles.part}>{part}</g>
                    <Body />
                    <Light lamp={styles.memberLamp} beam={styles.memberBeam} />
                </g>
            </g>
        </g>
    );
}

/** What every vehicle has in common. */
function Body() {
    return (
        <>
            <rect className={styles.body} x="-56" y="-18" width="112" height="33" rx="12" />
            <path className={styles.gleam} d="M-44-9Q-41-12-34-12" />
            <Wheel x={-34} />
            <Wheel x={34} />
        </>
    );
}

function Wheel({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} 17)`}>
            <g className={styles.spin}>
                <circle className={styles.ink} r="13" />
                <circle className={styles.paper} r="5.5" />
                <path className={styles.spokes} d="M0-11V-8M0 8V11M-11 0H-8M8 0H11" />
            </g>
        </g>
    );
}

/** Not there at first: the lamp is put on, then its beam turns on. */
function Light({ lamp, beam }: { lamp: string; beam: string }) {
    return (
        <g transform="translate(54 -5)">
            <g className={beam}><path className={styles.beam} d="M3 0L34-14V16Z" /></g>
            <g className={lamp}><circle className={styles.outlined} strokeWidth="3" r="6" /></g>
        </g>
    );
}

function Cabin() {
    return (
        <>
            <path className={styles.outlined} strokeWidth="4" d="M-38-18C-33-42-24-48-4-48C17-48 25-38 36-18Z" />
            <path className={styles.glass} d="M-26-22C-23-35-18-40-7-40V-22ZM1-40C13-40 18-34 24-22H1Z" />
        </>
    );
}

function CargoBox() {
    return (
        <>
            <rect className={styles.outlined} strokeWidth="4" x="-56" y="-66" width="68" height="48" rx="5" />
            <path className={styles.line} d="M-40-56V-28M-22-56V-28M-4-56V-28" />
            <path className={styles.outlined} strokeWidth="4" d="M16-18V-50H36Q44-50 47-41L52-18Z" />
            <path className={styles.glass} d="M24-42H35Q39-42 41-36L43-29H24Z" />
        </>
    );
}

function Ladder() {
    return (
        <>
            <rect className={styles.outlined} strokeWidth="4" x="-56" y="-42" width="68" height="24" rx="4" />
            <path className={styles.line} d="M-44-30H0" />
            <path className={styles.outlined} strokeWidth="4" d="M16-18V-50H44Q50-50 50-44V-18Z" />
            <path className={styles.glass} d="M24-42H42V-29H24Z" />
            <path className={styles.line} d="M-58-48L8-66M-55-39L11-57M-46-51L-43-42M-30-56L-27-47M-14-60L-11-51" />
            <path className={styles.siren} d="M26-51V-57Q33-65 40-57V-51Z" />
        </>
    );
}
