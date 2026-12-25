import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, Locale } from "@/i18n/getContent";
import { posts } from "@/components/BlogsPage/posts";

type Props = { params: Promise<{ locale: string; slug: string }> };

const findPost = (slug: string) => posts.find((post) => post.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const post = findPost(slug);
    return post ? { title: `${getContent(post.title, locale as Locale)} | 211 Journal` } : {};
}

export default async function Page({ params }: Props) {
    const { locale, slug } = await params;
    const post = findPost(slug);
    if (!post) notFound();

    return <post.Page locale={locale as Locale} />;
}
