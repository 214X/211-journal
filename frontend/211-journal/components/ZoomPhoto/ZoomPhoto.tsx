'use client';

import { useRef, type CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";

import styles from "./ZoomPhoto.module.css";

type ZoomPhotoProps = {
    photo: StaticImageData;
    alt: string;
    closeLabel: string;
    /** Rendered width of the small photo, for next/image. */
    sizes: string;
    /** Shapes the small photo: size, radius, object-position. */
    className?: string;
};

/* A photo that opens uncropped over the page. A click anywhere or Esc closes it. */
export default function ZoomPhoto({ photo, alt, closeLabel, sizes, className }: ZoomPhotoProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button
                type="button"
                className={`${styles.thumb} ${className ?? ""}`}
                aria-haspopup="dialog"
                onClick={() => dialogRef.current?.showModal()}
            >
                <Image src={photo} alt={alt} sizes={sizes} className={styles.thumbImage}/>
            </button>

            {/* showModal() handles Esc and gives the focus back to the small photo */}
            <dialog
                ref={dialogRef}
                className={styles.dialog}
                aria-label={alt}
                onClick={() => dialogRef.current?.close()}
            >
                {/* no onClick of its own: the click bubbles up to the dialog */}
                <button type="button" className={styles.close} aria-label={closeLabel}>
                    <Image
                        src={photo}
                        alt=""
                        sizes="(max-width: 711px) 90vw, 640px"
                        placeholder="blur"
                        className={styles.fullImage}
                        style={{ "--ratio": photo.width / photo.height } as CSSProperties}
                    />
                </button>
            </dialog>
        </>
    );
}
