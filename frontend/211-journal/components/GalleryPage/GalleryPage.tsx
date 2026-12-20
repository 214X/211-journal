import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import Gallery from "./Gallery";

import galleryPageContent from "./galleryPageContent.json";
import styles from "./GalleryPage.module.css";

export default async function GalleryPage() {
    const locale = (await getLocale()) as Locale;
    const t = getContent(galleryPageContent, locale);

    return (
        <section className={styles.galleryPageWrapper}>
            <h1 className={styles.title}>{t.title}</h1>
            <Gallery />
        </section>
    );
}
