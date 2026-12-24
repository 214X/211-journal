'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { getContent, Locale } from "@/i18n/getContent";
import { formatDate } from "../formatDate";
import { arrangePhotos, toCss, type Arrangement } from "../arrangePhotos";
import { ratioOf } from "../pileCards";
import PhotoView from "../PhotoView/PhotoView";
import type { Album, GalleryText } from "../types";

import styles from "./AlbumView.module.css";

const DURATION = 550;    // ms; matches the .photo transition in AlbumView.module.css
const STAGGER = 35;      // ms between one photo and the next
const MAX_STAGGER = 8;   // photos after the 8th leave together, so a big album doesn't drag

// width / height of a row of photos
const WIDE_ROW = 3.4;
const NARROW_ROW = 1.5;   // phones: one landscape photo or two portraits

type AlbumViewProps = {
    album: Album | null;   // null: closed
    locale: Locale;
    t: GalleryText;
    getStack: (slug: string) => HTMLElement | undefined;
    onClose: () => void;
};

export default function AlbumView({ album, locale, t, getStack, onClose }: AlbumViewProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    // The album on screen. It stays set while the closing animation plays,
    // when `album` is already null.
    const [shown, setShown] = useState<Album | null>(album);
    const [photoIndex, setPhotoIndex] = useState<number | null>(null);   // null: grid
    const opener = useRef<HTMLButtonElement | null>(null);   // the thumbnail that opened the photo

    if (album && album !== shown) {
        setShown(album);
        setPhotoIndex(null);
    }

    const closePhoto = () => {
        setPhotoIndex(null);
        opener.current?.focus();   // back to where the reader was in the grid
    };

    // Open: start every photo on the pile, then let them fly to their place in the grid
    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!shown || !dialog) return;

        // show(), not showModal(): a modal dialog sits in the browser's top layer,
        // above everything, and would cover the navbar. This one stays under it (see z-index in the CSS).
        // The album's own scrollbar takes the page's place: the page stops scrolling but keeps
        // its scrollbar's room (so nothing behind or the navbar moves), and the album, which
        // reaches over that room, shows its scrollbar right where the page's was.
        const gutter = window.innerWidth - document.documentElement.clientWidth;   // scrollbar width, 0 if none
        lockPageScroll(gutter > 0);
        dialog.style.overflowY = gutter > 0 ? "scroll" : "auto";
        dialog.style.setProperty("--page-gutter", `${gutter}px`);

        dialog.show();
        const stack = getStack(shown.slug);
        const photos = photoElements(dialog);

        if (stack && !reducedMotion()) {
            stack.style.visibility = "hidden";   // the pile turns into the photos
            pile(photos, stack, false);
        }
        dialog.dataset.state = "closed";
        dialog.getBoundingClientRect();   // draw the start positions before animating

        const frame = requestAnimationFrame(() => {
            dialog.dataset.state = "open";
            spread(photos);
        });
        return () => cancelAnimationFrame(frame);
    }, [shown, getStack]);

    // safety net: the page scrolls again if the gallery goes away while an album is open
    useEffect(() => {
        if (!shown) return;
        return unlockPageScroll;
    }, [shown]);

    // Close: photos gather back onto the pile, then the dialog goes away
    useEffect(() => {
        const dialog = dialogRef.current;
        if (album || !shown || !dialog) return;

        const stack = getStack(shown.slug);
        const animate = stack !== undefined && !reducedMotion();

        // the page's scrollbar comes back first and the album's goes away,
        // so the pile is measured where it will really be when the photos land
        unlockPageScroll();
        dialog.dataset.state = "closing";
        if (animate) pile(photoElements(dialog), stack, true);

        const timer = setTimeout(() => {
            dialog.close();
            if (stack) {
                stack.style.visibility = "";
                // focus back on the album that was open, like closing the big photo does
                stack.parentElement?.querySelector("button")?.focus({ preventScroll: true });
            }
            setShown(null);
            setPhotoIndex(null);
        }, animate ? DURATION + STAGGER * MAX_STAGGER : 0);
        return () => clearTimeout(timer);
    }, [album, shown, getStack]);

    if (!shown) return null;

    const ratios = shown.photos.map(ratioOf);
    const wide = arrangePhotos(ratios, WIDE_ROW);
    const narrow = arrangePhotos(ratios, NARROW_ROW);

    return (
        <dialog
            ref={dialogRef}
            className={styles.view}
            aria-labelledby={titleId}
            tabIndex={-1}   // a click anywhere inside keeps the focus here, so Esc still works
            // Esc: the big photo first, then the album, always with its animation
            onKeyDown={e => {
                if (e.key !== "Escape") return;
                e.preventDefault();
                if (photoIndex !== null) closePhoto();
                else onClose();
            }}
        >
            <div className={styles.backdrop} onClick={onClose} />

            <div className={styles.content}>
                <header className={styles.header}>
                    <div>
                        <h2 id={titleId} className={styles.title}>{getContent(shown.title, locale)}</h2>
                        <p className={styles.details}>
                            {formatDate(shown.addedAt, locale)} · {shown.photos.length} {t.photos}
                        </p>
                        <p className={styles.description}>{getContent(shown.description, locale)}</p>
                    </div>
                    <button type="button" className={styles.close} onClick={onClose}>
                        {t.close}
                    </button>
                </header>

                <ul
                    className={styles.photos}
                    style={{
                        "--wide-height": toCss(wide.height),
                        "--narrow-height": toCss(narrow.height),
                    } as React.CSSProperties}
                >
                    {shown.photos.map((photo, i) => (
                        <li key={photo.src.src} className={styles.photo} data-photo style={{ ...place("wide", wide, i), ...place("narrow", narrow, i) }}>
                            <button
                                type="button"
                                className={styles.thumb}
                                onClick={e => {
                                    opener.current = e.currentTarget;
                                    setPhotoIndex(i);
                                }}
                            >
                                <Image
                                    src={photo.src}
                                    alt={getContent(photo.alt, locale)}
                                    fill
                                    sizes={`(max-width: 40rem) ${Math.ceil(narrow.boxes[i].w.width * 100)}vw, ${Math.ceil(wide.boxes[i].w.width * 990)}px`}
                                    placeholder="blur"
                                    className={styles.image}
                                />
                                {/* hidden from screen readers: they get the photo's description here, the caption in the big view */}
                                <span className={styles.caption} aria-hidden="true">
                                    {getContent(photo.caption, locale)}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            {photoIndex !== null && (
                <PhotoView
                    photos={shown.photos}
                    index={photoIndex}
                    locale={locale}
                    t={t}
                    onChange={setPhotoIndex}
                    onClose={closePhoto}
                />
            )}
        </dialog>
    );
}

// ----- layout -----

/** A photo's place as CSS variables: --wide-x, --wide-y… */
function place(name: "wide" | "narrow", { boxes }: Arrangement, i: number) {
    const { x, y, w, h } = boxes[i];
    return {
        [`--${name}-x`]: toCss(x),
        [`--${name}-y`]: toCss(y),
        [`--${name}-w`]: toCss(w),
        [`--${name}-h`]: toCss(h),
    } as React.CSSProperties;
}

// ----- page scroll -----

function lockPageScroll(keepGutter: boolean) {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    if (keepGutter) root.style.scrollbarGutter = "stable";
}

function unlockPageScroll() {
    const root = document.documentElement;
    root.style.overflow = "";
    root.style.scrollbarGutter = "";
}

// ----- animation helpers -----

function photoElements(dialog: HTMLElement) {
    return [...dialog.querySelectorAll<HTMLElement>("[data-photo]")];
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// a card's tilt right now, in degrees: a pile pointed at is looser than a resting one
function tiltOf(card: HTMLElement) {
    const { a, b } = new DOMMatrix(getComputedStyle(card).transform);
    return Math.atan2(b, a) * 180 / Math.PI;
}

const delay = (i: number) => Math.min(i, MAX_STAGGER) * STAGGER;

// Move every photo onto its card in the pile: same center, size and tilt.
// Photos past the pile's cards hide behind the top one.
function pile(photos: HTMLElement[], stack: HTMLElement, animate: boolean) {
    const cards = [...stack.querySelectorAll<HTMLElement>("[data-pos]")];

    photos.forEach((el, i) => {
        const own = cards.find(card => card.dataset.index === String(i));   // its card, if the pile has one
        const card = own ?? cards[0];
        const c = card.getBoundingClientRect();   // only its center: the tilt makes this box bigger than the card
        const r = el.getBoundingClientRect();
        const x = c.left + c.width / 2 - (r.left + r.width / 2);
        const y = c.top + c.height / 2 - (r.top + r.height / 2);
        const scale = card.offsetWidth / r.width;
        const tilt = own ? tiltOf(own) : 0;
        // closing: the last photos leave first, so the top of the pile lands last
        const wait = animate ? `${delay(photos.length - 1 - i)}ms` : "";

        el.style.transition = animate ? "" : "none";
        el.style.transitionDelay = wait;
        el.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${scale})`;
        el.style.opacity = own ? "1" : "0";
        // the pile's cards in their own order, above all the others
        el.style.zIndex = String(photos.length - i + (own ? photos.length * (cards.length - cards.indexOf(own)) : 0));
    });
}

// Let every photo go back to its place in the grid, one after another
function spread(photos: HTMLElement[]) {
    photos.forEach((el, i) => {
        el.style.transition = "";
        el.style.transitionDelay = `${delay(i)}ms`;
        el.style.transform = "";
        el.style.opacity = "";
    });
}
