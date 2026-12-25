'use client';

import { useEffect, useRef } from "react";
import { createHand } from "./createHand";

import styles from "./Guide.module.css";

/** A waving hand made of dots. */
export default function DotHand() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        return createHand(canvasRef.current);
    }, []);

    return <canvas ref={canvasRef} className={styles.hand} aria-hidden="true"/>;
}
