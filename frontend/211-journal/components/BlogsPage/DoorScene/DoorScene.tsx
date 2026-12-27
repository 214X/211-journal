'use client';

import type { CSSProperties } from "react";
import { getContent, Locale } from "@/i18n/getContent";
import { useOnScreen } from "../useOnScreen";

import doorSceneContent from "./doorSceneContent.json";
import styles from "./DoorScene.module.css";

/* Polymorphism as a cartoon. One request goes to three cars, and each opens its door in its own way.
   All the movement is in the CSS file; it runs only while the scene is on screen. */
export default function DoorScene({ locale }: { locale: Locale }) {
    const t = getContent(doorSceneContent, locale);
    const [sceneRef, onScreen] = useOnScreen<HTMLDivElement>();

    const cars = [
        { x: 120, name: t.sedan, drawing: <Sedan /> },
        { x: 340, name: t.sportsCar, drawing: <SportsCar /> },
        { x: 560, name: t.minibus, drawing: <Minibus /> },
    ];

    return (
        <div ref={sceneRef} className={styles.scene} data-playing={onScreen}>
            <svg viewBox="0 0 680 320" role="img" aria-label={t.alt}>
                <path className={styles.road} d="M340 70V138M120 138V104H560V138" />

                <g transform="translate(340 40)">
                    <g className={styles.request}>
                        <rect className={styles.outlined} x="-100" y="-23" width="200" height="46" rx="23" />
                        <text className={styles.label} y="7">{t.request}</text>
                    </g>
                </g>

                {cars.map(({ x }) => (
                    <circle key={x} className={styles.signal} r="7" style={{ "--x": `${x}px` } as CSSProperties} />
                ))}

                {cars.map(({ x, name, drawing }) => (
                    <g key={x}>
                        <g transform={`translate(${x} 242) scale(1.3)`}>
                            <g className={styles.hop}>{drawing}</g>
                        </g>
                        <text className={styles.label} x={x} y="309">{name}</text>
                    </g>
                ))}
            </svg>
        </div>
    );
}

/* ----- the cars: each one is drawn around its own 0,0, from the back to the front ----- */

function Sedan() {
    return (
        <>
            <Body />
            <path className={styles.outlined} d="M-44-18C-38-42-30-51-10-51H2C18-51 28-38 40-18Z" />
            <path className={styles.glass} d="M-35-22C-31-37-25-44-16-45V-22Z" />
            <path className={styles.inside} d="M-10 9V-45H2C13-45 20-34 27-18V2Q21 4 19 9Z" />
            <path className={styles.seat} d="M-1 3V-17M-1 3H12" />
            <Wheels />
            <g className={styles.swing}>
                <path className={styles.outlined} d="M-10-18V-45H2C13-45 20-34 27-18Z" />
                <path className={styles.glass} d="M-5-22V-40H1C9-40 14-32 19-22Z" />
                <path className={styles.metal} d="M-10-18H27V2Q21 4 19 9H-10Z" />
                <path className={styles.line} d="M-5-10H2" />
            </g>
        </>
    );
}

function SportsCar() {
    return (
        <>
            <Body />
            <path className={styles.line} d="M-54-20V-30M-61-31H-43" />
            <path className={styles.outlined} d="M-40-18C-28-33-18-39 0-39C18-39 30-29 50-18Z" />
            <path className={styles.glass} d="M-29-22C-24-28-20-31-17-32V-22Z" />
            <path className={styles.inside} d="M-12 9V-35C2-37 14-32 27-18V2Q21 4 19 9Z" />
            <path className={styles.seat} d="M-3 3V-17M-3 3H10" />
            <Wheels />
            <g className={styles.lift}>
                <path className={styles.outlined} d="M-12-18V-35C2-37 14-32 27-18Z" />
                <path className={styles.glass} d="M-7-22V-31C1-32 9-28 16-22Z" />
                <path className={styles.metal} d="M-12-18H27V2Q21 4 19 9H-12Z" />
                <path className={styles.line} d="M-7-10H0" />
            </g>
        </>
    );
}

function Minibus() {
    return (
        <>
            <Body />
            <path className={styles.outlined} d="M-62-16V-60Q-62-68-54-68H34Q44-68 48-58L62-16Z" />
            <path className={styles.glass} d="M-54-58H-20V-30H-54ZM29-58H39L49-30H29Z" />
            <path className={styles.inside} d="M-12 6V-61H22V6Z" />
            <path className={styles.seat} d="M-2 0V-20M-2 0H11" />
            <g className={styles.slide}>
                <path className={styles.outlined} d="M-12-18V-61H22V-18Z" />
                <path className={styles.glass} d="M-6-55H16V-29H-6Z" />
                <path className={styles.metal} d="M-12-20H22V6H-12Z" />
                <path className={styles.line} d="M-7-12H0" />
            </g>
            <Wheels />   {/* in front of the door, which slides past the back wheel */}
        </>
    );
}

function Body() {
    return (
        <>
            <rect className={styles.metal} x="-62" y="-18" width="124" height="33" rx="12" />
            <path className={styles.gleam} d="M-51-9Q-48-12-41-12" />
        </>
    );
}

function Wheels() {
    return [-37, 38].map((x) => (
        <g key={x} transform={`translate(${x} 17)`}>
            <circle className={styles.ink} r="13" />
            <circle className={styles.paper} r="5.5" />
        </g>
    ));
}
