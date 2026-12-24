'use client';

import { useEffect, useRef } from "react";
import { createSign } from "../ContactPage/createSign";

import styles from "./GalleryPage.module.css";

/* The page's title, written in dots like the contact page's greeting. */
export default function GallerySign({ title }: { title: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        const sign = createSign(canvasRef.current, title);
        return sign.destroy;
    }, [title]);

    return (
        <h1 className={styles.title}>
            <span className={styles.hidden}>{title}</span>
            <canvas ref={canvasRef} className={styles.sign} aria-hidden="true"/>
        </h1>
    );
}
