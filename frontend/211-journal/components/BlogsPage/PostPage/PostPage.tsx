import type { ReactNode } from "react";
import { getContent } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import { formatDate } from "../../GalleryPage/formatDate";
import type { Post, PostProps } from "../types";
import TableOfContents from "../TableOfContents/TableOfContents";

import blogsPageContent from "../blogsPageContent.json";
import styles from "./PostPage.module.css";

/* Ready-made parts for a post. A post uses the ones it wants, or none of them. */

type Children = { children: ReactNode };

const ARTICLE_ID = "post";

/** The page's width and spacing. A long post can ask for a table of contents that follows the reader:
    <PostPage tableOfContents>. It lists the post's Headings and SubHeadings by itself. */
export function PostPage({ tableOfContents = false, children }: Children & { tableOfContents?: boolean }) {
    return (
        <>
            {/* outside the article: that is a size container, which can hold on to fixed elements */}
            {tableOfContents && <TableOfContents articleId={ARTICLE_ID} />}
            <article id={ARTICLE_ID} className={styles.postPage}>{children}</article>
        </>
    );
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

/** With an id, links on the page can jump to it. */
export function Heading({ id, children }: Children & { id?: string }) {
    return <h2 id={id} className={styles.heading}>{children}</h2>;
}

/** A smaller heading for a part of a section. */
export function SubHeading({ children }: Children) {
    return <h3 className={styles.subHeading}>{children}</h3>;
}

/** One red line. */
export function Highlight({ children }: Children) {
    return <p className={styles.highlight}>{children}</p>;
}

/** The one sentence to remember from a section, red and centered. */
export function KeySentence({ children }: Children) {
    return <p className={styles.keySentence}>{children}</p>;
}

/** A centered list of red words in the font of code. A word with a section jumps to the heading with that id. */
export function CodeWords({ words }: { words: { word: string; section?: string }[] }) {
    return (
        <ul className={styles.codeWords}>
            {words.map(({ word, section }) => <li key={word}>{section ? <a href={`#${section}`}>{word}</a> : word}</li>)}
        </ul>
    );
}

/** A sentence that matters, underlined inside a paragraph. */
export function Underline({ children }: Children) {
    return <em className={styles.underline}>{children}</em>;
}

/** A link to another site, opened in a new tab. */
export function ExternalLink({ href, children }: Children & { href: string }) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={styles.externalLink}>{children}</a>;
}

/** A few red words inside a paragraph. */
export function RedWords({ children }: Children) {
    return <em className={styles.redWords}>{children}</em>;
}

/** The name of the section that comes next, said at the end of the one before it. */
export function NextSection({ children }: Children) {
    return <strong className={styles.nextSection}>{children}</strong>;
}

/** A word of code inside a paragraph. */
export function Code({ children }: Children) {
    return <code className={styles.code}>{children}</code>;
}

/** A small table. The first cell of every row names the row. */
export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
    return (
        <table className={styles.table}>
            <thead>
                <tr>{head.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
                {rows.map(([name, ...cells], i) => (
                    <tr key={i}>
                        <th scope="row">{name}</th>
                        {cells.map((cell, j) => <td key={j}>{cell}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** A short list inside the text. */
export function List({ items }: { items: string[] }) {
    return (
        <ul className={styles.list}>
            {items.map((item) => <li key={item}>{item}</li>)}
        </ul>
    );
}

/** Something long that stays closed until the reader asks for it. */
export function Foldable({ label, children }: Children & { label: string }) {
    return (
        <details className={styles.foldable}>
            <summary>{label}</summary>
            {children}
        </details>
    );
}
