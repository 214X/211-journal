import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import { formatDate } from "../../GalleryPage/formatDate";
import type { Block, Post } from "../types";

import blogsPageContent from "../blogsPageContent.json";
import styles from "./PostPage.module.css";

export default async function PostPage({ post }: { post: Post }) {
    const locale = (await getLocale()) as Locale;
    const t = getContent(blogsPageContent, locale);
    const { title, blocks } = getContent(post.content, locale);

    return (
        <article className={styles.postPage}>
            <header className={styles.header}>
                <Link href="/blogs" className={styles.back}><span aria-hidden="true">←</span> {t.title}</Link>
                <h1 className={styles.title}>{title}</h1>
                <time dateTime={post.date} className={styles.date}>{formatDate(post.date, locale)}</time>
            </header>
            <div className={styles.body}>
                {blocks.map((block, i) => <BlockView key={i} block={block} />)}
            </div>
        </article>
    );
}

function BlockView({ block }: { block: Block }) {
    switch (block.type) {
        case "heading": return <h2 className={styles.heading}>{block.text}</h2>;
        case "highlight": return <p className={styles.highlight}>{block.text}</p>;
        case "text":    return <p>{block.text}</p>;
    }
}
