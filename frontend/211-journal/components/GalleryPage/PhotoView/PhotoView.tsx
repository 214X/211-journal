'use client';

import { useEffect, useRef } from "react";
import Image from "next/image";
import { getContent, Locale } from "@/i18n/getContent";
import { formatDate } from "../formatDate";
import type { GalleryText, Photo } from "../types";

import styles from "./PhotoView.module.css";

type PhotoViewProps = {
    photos: Photo[];
    index: number;
    locale: Locale;
    t: GalleryText;
    onChange: (index: number) => void;
    onClose: () => void;
};

/* One photo, uncropped, with its caption and dates. Lives inside the album's dialog. */
export default function PhotoView({ photos, index, locale, t, onChange, onClose }: PhotoViewProps) {
    const viewRef = useRef<HTMLDivElement>(null);
    const photo = photos[index];
    const count = photos.length;

    // wraps around: next after the last is the first
    const previous = () => onChange((index - 1 + count) % count);
    const next = () => onChange((index + 1) % count);

    // focus moves in, so the arrow keys work right away
    useEffect(() => {
        viewRef.current?.focus();
    }, []);

    return (
        <div
            ref={viewRef}
            className={styles.view}
            tabIndex={-1}
            onKeyDown={e => {
                if (e.key === "ArrowRight") next();
                if (e.key === "ArrowLeft") previous();
            }}
        >
            <div className={styles.bar}>
                <button type="button" className={styles.back} onClick={onClose}>
                    ← {t.back}
                </button>
                <div className={styles.nav}>
                    <button type="button" onClick={previous} aria-label={t.previous}>←</button>
                    <span aria-live="polite">{index + 1} / {count}</span>
                    <button type="button" onClick={next} aria-label={t.next}>→</button>
                </div>
            </div>

            <figure className={styles.figure}>
                <div className={styles.frame}>
                    <Image
                        key={photo.src.src}   // a new photo fades in instead of swapping in place
                        src={photo.src}
                        alt={getContent(photo.alt, locale)}
                        fill
                        sizes="(max-width: 990px) 100vw, 990px"
                        placeholder="blur"
                        className={styles.image}
                    />
                </div>

                <figcaption className={styles.caption}>
                    <p className={styles.text}>{getContent(photo.caption, locale)}</p>
                    <dl className={styles.meta}>
                        <div>
                            <dt>{t.taken}</dt>
                            <dd>{formatDate(photo.takenAt, locale)}</dd>
                        </div>
                        <div>
                            <dt>{t.added}</dt>
                            <dd>{formatDate(photo.addedAt, locale)}</dd>
                        </div>
                        {photo.camera && (
                            <div>
                                <dt>{t.camera}</dt>
                                <dd>{photo.camera}</dd>
                            </div>
                        )}
                    </dl>
                </figcaption>
            </figure>
        </div>
    );
}
