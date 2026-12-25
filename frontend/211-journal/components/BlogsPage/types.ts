import type { ComponentType } from "react";
import type { Locale } from "@/i18n/getContent";

export type PostProps = { locale: Locale };

export type Post = {
    slug: string;   // the post's address: /blogs/<slug>
    date: string;   // "2026-12-24"
    title: Record<Locale, string>;
    Page: ComponentType<PostProps>;   // draws the whole page, in both languages
};
