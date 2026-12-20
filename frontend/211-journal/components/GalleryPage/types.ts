import type { StaticImageData } from "next/image";
import type { Locale } from "@/i18n/getContent";

export type Localized = Record<Locale, string>;

export type Photo = {
    src: StaticImageData;
    caption: Localized;      // no title, only a caption
    alt: Localized;          // short description for screen readers
    camera?: string;         // "Fujifilm X100V"
    takenAt: string;         // "2026-11-03"
    addedAt: string;
};

export type Album = {
    slug: string;            // used in the URL: /gallery?album=akvaryum
    title: Localized;
    description: Localized;
    addedAt: string;
    photos: Photo[];
};

import type galleryPageContent from "./galleryPageContent.json";

/** The gallery's interface text in one language. */
export type GalleryText = typeof galleryPageContent.tr;
