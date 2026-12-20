import Image from "next/image";
import { getContent, Locale } from "@/i18n/getContent";
import { formatDate } from "../formatDate";
import type { Album } from "../types";

import styles from "./AlbumStack.module.css";

// tilt of each card in the pile, top first; keep in sync with AlbumStack.module.css
export const STACK_TILTS = [0, 3, -4];

type AlbumStackProps = {
    album: Album;
    locale: Locale;
    photosLabel: string;   // "fotoğraf" / "photos"
    /** Load right away: for the albums visible when the page opens. */
    eager?: boolean;
    onOpen: () => void;
    /** The pile's box: the open album flies out of it and back into it. */
    stackRef?: React.Ref<HTMLDivElement>;
};

export default function AlbumStack({ album, locale, photosLabel, eager = false, onOpen, stackRef }: AlbumStackProps) {
    const cards = album.photos.slice(0, STACK_TILTS.length);

    return (
        <figure className={styles.album}>
            <div className={styles.stack} ref={stackRef}>
                {cards.map((photo, i) => (
                    <Image
                        key={photo.src.src}
                        src={photo.src}
                        // only the top photo is described; the ones behind are decoration
                        alt={i === 0 ? getContent(photo.alt, locale) : ""}
                        fill
                        sizes="(max-width: 560px) 70vw, 330px"
                        placeholder="blur"
                        loading={eager ? "eager" : "lazy"}
                        className={styles.card}
                        data-pos={i}
                        style={{ zIndex: cards.length - i }}
                    />
                ))}
            </div>

            <figcaption className={styles.meta}>
                <h2 className={styles.title}>
                    {/* its ::after covers the whole figure, so a click on the pile opens it too */}
                    <button type="button" className={styles.open} onClick={onOpen}>
                        {getContent(album.title, locale)}
                    </button>
                </h2>
                <p className={styles.details}>
                    {formatDate(album.addedAt, locale)} · {album.photos.length} {photosLabel}
                </p>
            </figcaption>
        </figure>
    );
}
