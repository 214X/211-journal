import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import { getLastPlayedTrack } from "@/lib/spotify";
import { posts } from "@/components/BlogsPage/posts";

import homeHeroContent from "./homeHeroContent.json";
import HeroCover from "./HeroCover";

/* The home page opens like a magazine cover. The server brings the texts, the last song and the latest post,
   HeroCover does everything that moves. */
export default async function HomeHero() {
    const locale = (await getLocale()) as Locale;
    const track = await getLastPlayedTrack();

    const [latest] = posts;

    return (
        <HeroCover
            t={getContent(homeHeroContent, locale)}
            track={track}
            post={{ title: getContent(latest.title, locale), href: `/blogs/${latest.slug}` }}
        />
    );
}
