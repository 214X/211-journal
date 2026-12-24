import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import { formatDate } from "../GalleryPage/formatDate";
import BlogsSign from "./BlogsSign";
import { posts } from "./posts";

import blogsPageContent from "./blogsPageContent.json";
import styles from "./BlogsPage.module.css";

export default async function BlogsPage() {
    const locale = (await getLocale()) as Locale;
    const t = getContent(blogsPageContent, locale);

    return (
        <section className={styles.blogsPage}>
            <header className={styles.header}>
                <BlogsSign title={t.title} />
                <p className={styles.intro}>{t.intro}</p>
            </header>
            <ul>
                {posts.map(({ slug, date, content }) => (
                    <li key={slug} className={styles.row}>
                        <Link href={`/blogs/${slug}`} className={styles.link}>
                            <span className={styles.name}>{getContent(content, locale).title}</span>
                            <time dateTime={date} className={styles.date}>{formatDate(date, locale)}</time>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
