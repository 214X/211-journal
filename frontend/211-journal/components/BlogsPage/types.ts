import type { Locale } from "@/i18n/getContent";

/** One piece of a post, in reading order. */
export type Block =
    | { type: "text"; text: string }
    | { type: "heading"; text: string }
    | { type: "highlight"; text: string };   // one big red line

export type Post = {
    slug: string;   // the post's address: /blogs/<slug>
    date: string;   // "2026-12-24"
    content: Record<Locale, { title: string; blocks: Block[] }>;
};
