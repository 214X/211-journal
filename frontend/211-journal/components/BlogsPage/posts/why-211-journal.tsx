import type { Post, PostProps } from "../types";
import { PostPage, PostHeader, PostBody, Heading, Highlight } from "../PostPage/PostPage";

export const why211Journal: Post = {
    slug: "why-211-journal",
    date: "2026-12-24",
    title: {
        tr: "211 Journal’ı neden açtım?",
        en: "Why did I start 211 Journal?",
    },
    Page: Why211Journal,
};

function Why211Journal({ locale }: PostProps) {
    return (
        <PostPage>
            <PostHeader post={why211Journal} locale={locale} />
            <PostBody>
                {locale === "tr" ? (
                    <>
                        <p>Öğrendiklerimin çoğunu unutuyorum. Tükettiklerimin de. Ürettiklerimin bir kısmı ise kimsenin açmadığı klasörlerde duruyor. Hepsinin bir arada durduğu bir yer istedim ve burayı açtım.</p>

                        <Heading>Neden kendi sitem?</Heading>
                        <p>Bunları hazır bir platformda da paylaşabilirdim. Ama orada her şey herkesinkiyle aynı görünüyor ve kuralları başkası koyuyor. İnternette kısmen de olsa bana ait bir köşe istedim.</p>

                        <Heading>Burada ne bulacaksın?</Heading>
                        <p>Belli bir konusu ya da takvimi yok. Bazen teknik bir şey anlatırım, bazen izlediğim bir filmi, bazen de yalnızca aklımdan geçeni. Hepsini önce kendim için yazıyorum. Sana da bir şey katarsa ne güzel.</p>

                        <Highlight>Bu da ilk kayıt.</Highlight>
                    </>
                ) : (
                    <>
                        <p>I forget most of what I learn. Most of what I consume, too. And some of what I make sits in folders nobody opens. I wanted one place where it could all live together, so I started this one.</p>

                        <Heading>Why my own site?</Heading>
                        <p>I could have shared all this on a ready-made platform. But everything there looks like everyone else’s, and someone else makes the rules. I wanted a corner of the internet that’s at least partly mine.</p>

                        <Heading>What will you find here?</Heading>
                        <p>There’s no set topic and no schedule. Sometimes I’ll explain something technical, sometimes I’ll talk about a film I watched, and sometimes just whatever’s on my mind. I write it all for myself first. If you get something out of it too, even better.</p>

                        <Highlight>This is the first entry.</Highlight>
                    </>
                )}
            </PostBody>
        </PostPage>
    );
}
