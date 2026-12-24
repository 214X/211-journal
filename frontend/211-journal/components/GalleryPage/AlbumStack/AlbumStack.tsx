import Image from "next/image";
import { getContent, Locale } from "@/i18n/getContent";
import { formatDate } from "../formatDate";
import { pileCards, ratioOf } from "../pileCards";
import type { Album, Photo } from "../types";

import styles from "./AlbumStack.module.css";

// width / height, read by the CSS: a landscape photo stays landscape, a portrait one portrait
const ratio = (photo: Photo) => ({ "--ratio": ratioOf(photo) }) as React.CSSProperties;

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
    const cards = pileCards(album.photos);
    const cover = album.photos[cards[0]];

    return (
        <figure className={styles.album}>
            <div className={styles.stack} style={ratio(cover)} ref={stackRef}>
                {cards.map((index, i) => {
                    const photo = album.photos[index];
                    return <Image
                        key={photo.src.src}
                        src={photo.src}
                        // only the top photo is described; the ones behind are decoration
                        alt={i === 0 ? getContent(photo.alt, locale) : ""}
                        sizes="(max-width: 640px) 70vw, 390px"
                        placeholder="blur"
                        loading={eager ? "eager" : "lazy"}
                        className={styles.card}
                        data-pos={i}
                        data-index={index}   // AlbumView.tsx finds the photo's card by it
                        style={{ ...ratio(photo), zIndex: cards.length - i }}
                    />;
                })}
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
