import type { ReactNode } from "react";
import { getContent } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import { formatDate } from "../../GalleryPage/formatDate";
import type { Post, PostProps } from "../types";

import blogsPageContent from "../blogsPageContent.json";
import styles from "./PostPage.module.css";

/* Ready-made parts for a post. A post uses the ones it wants, or none of them. */

type Children = { children: ReactNode };

/** The page's width and spacing. */
export function PostPage({ children }: Children) {
    return <article className={styles.postPage}>{children}</article>;
}

/** The way back to the list, the big title and the date. */
export function PostHeader({ post, locale }: PostProps & { post: Post }) {
    const t = getContent(blogsPageContent, locale);

    return (
        <header className={styles.header}>
            <Link href="/blogs" className={styles.back}><span aria-hidden="true">←</span> {t.title}</Link>
            <h1 className={styles.title}>{getContent(post.title, locale)}</h1>
            <time dateTime={post.date} className={styles.date}>{formatDate(post.date, locale)}</time>
        </header>
    );
}

/** The column of reading text. */
export function PostBody({ children }: Children) {
    return <div className={styles.body}>{children}</div>;
}

export function Heading({ children }: Children) {
    return <h2 className={styles.heading}>{children}</h2>;
}

/** One big red line. */
export function Highlight({ children }: Children) {
    return <p className={styles.highlight}>{children}</p>;
}
