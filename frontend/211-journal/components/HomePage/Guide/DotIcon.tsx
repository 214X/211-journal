'use client';

import { useEffect, useRef } from "react";
import { createDotIcon, type IconName } from "./createDotIcon";

import styles from "./Guide.module.css";

/** A card's icon, made of dots. */
export default function DotIcon({ name, turn }: { name: IconName; turn: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        return createDotIcon(canvasRef.current, name, turn);
    }, [name, turn]);

    return <canvas ref={canvasRef} className={styles.icon} aria-hidden="true"/>;
}
