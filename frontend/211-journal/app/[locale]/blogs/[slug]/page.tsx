import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, Locale } from "@/i18n/getContent";
import { posts } from "@/components/BlogsPage/posts";
import PostPage from "@/components/BlogsPage/PostPage/PostPage";

type Props = { params: Promise<{ locale: string; slug: string }> };

const findPost = (slug: string) => posts.find((post) => post.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const post = findPost(slug);
    return post ? { title: `${getContent(post.content, locale as Locale).title} | 211 Journal` } : {};
}

export default async function Page({ params }: Props) {
    const post = findPost((await params).slug);
    if (!post) notFound();

    return <PostPage post={post} />;
}
