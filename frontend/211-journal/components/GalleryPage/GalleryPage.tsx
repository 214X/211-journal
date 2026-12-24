import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import Gallery from "./Gallery";
import GallerySign from "./GallerySign";

import galleryPageContent from "./galleryPageContent.json";
import styles from "./GalleryPage.module.css";

export default async function GalleryPage() {
    const locale = (await getLocale()) as Locale;
    const t = getContent(galleryPageContent, locale);

    return (
        <section className={styles.galleryPageWrapper}>
            <header className={styles.header}>
                <GallerySign title={t.title} />
                <p className={styles.intro}>{t.intro}</p>
            </header>
            <Gallery />
        </section>
    );
}
