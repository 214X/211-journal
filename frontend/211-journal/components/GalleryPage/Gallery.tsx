'use client';

import { useCallback, useRef } from "react";
import { useLocale } from "next-intl";
import { getContent, Locale } from "@/i18n/getContent";
import { albums } from "./albums";
import AlbumStack from "./AlbumStack/AlbumStack";
import AlbumView from "./AlbumView/AlbumView";
import { useAlbumParam, openAlbum, closeAlbum } from "./useAlbumParam";

import galleryPageContent from "./galleryPageContent.json";
import styles from "./GalleryPage.module.css";

const EAGER_ALBUMS = 3;   // roughly the first row: loaded right away, the rest as you scroll

export default function Gallery() {
    const locale = useLocale() as Locale;
    const t = getContent(galleryPageContent, locale);
    const slug = useAlbumParam();
    const album = albums.find(a => a.slug === slug) ?? null;

    // each album's pile, so the open album can fly out of it and back into it
    const stacks = useRef(new Map<string, HTMLDivElement>());
    const getStack = useCallback((slug: string) => stacks.current.get(slug), []);

    return (
        <>
            {/* inert while an album is open: the piles behind can't be clicked or tabbed to */}
            <ul className={styles.albums} inert={album !== null}>
                {albums.map((a, i) => (
                    <li key={a.slug}>
                        <AlbumStack
                            album={a}
                            locale={locale}
                            photosLabel={t.photos}
                            eager={i < EAGER_ALBUMS}
                            onOpen={() => openAlbum(a.slug)}
                            stackRef={el => {
                                if (el) stacks.current.set(a.slug, el);
                                return () => { stacks.current.delete(a.slug); };
                            }}
                        />
                    </li>
                ))}
            </ul>

            <AlbumView
                album={album}
                locale={locale}
                t={t}
                getStack={getStack}
                onClose={closeAlbum}
            />
        </>
    );
}
